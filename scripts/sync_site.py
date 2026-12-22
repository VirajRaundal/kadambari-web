#!/usr/bin/env python3
"""Zero-dependency partial sync, feed/GEO generator, and clean-URL validator for kadambari.xyz."""

from __future__ import annotations

import datetime as dt
import html
import json
import re
import sys
import xml.etree.ElementTree as ET
from email.utils import format_datetime
from html.parser import HTMLParser
from pathlib import Path
from typing import Dict, List, Tuple

SITE = "https://kadambari.xyz"
ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
PARTIALS = ROOT / "_partials"
BLOG_DIR = PUBLIC / "blog"


class _TextExtractor(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self._skip = 0
        self.parts: List[str] = []

    def handle_starttag(self, tag: str, attrs: List[Tuple[str, str | None]]) -> None:
        if tag in {"script", "style", "svg", "nav", "aside"}:
            self._skip += 1
        elif self._skip == 0 and tag in {"p", "h1", "h2", "h3", "li", "tr", "br"}:
            self.parts.append("\n")

    def handle_endtag(self, tag: str) -> None:
        if tag in {"script", "style", "svg", "nav", "aside"} and self._skip > 0:
            self._skip -= 1

    def handle_data(self, data: str) -> None:
        if self._skip == 0:
            self.parts.append(data)

    def get_text(self) -> str:
        raw = "".join(self.parts)
        lines = [re.sub(r"[ \t]+", " ", ln).strip() for ln in raw.splitlines()]
        return "\n".join(ln for ln in lines if ln)


def _replace_marker(content: str, marker: str, body: str) -> str:
    pattern = re.compile(
        rf"(<!-- {re.escape(marker)} -->)(.*?)(<!-- /{re.escape(marker)} -->)",
        re.DOTALL,
    )
    replacement = f"<!-- {marker} -->\n{body.strip()}\n  <!-- /{marker} -->"
    updated, count = pattern.subn(replacement, content)
    if count == 0:
        raise ValueError(f"Missing marker <!-- {marker} -->")
    return updated


def _extract_meta(text: str, slug: str) -> Dict[str, str]:
    title_m = re.search(r"<title>(.*?)</title>", text, re.DOTALL | re.IGNORECASE)
    full_title = html.unescape(title_m.group(1).strip()) if title_m else slug
    title = full_title.split(" | ")[0].strip()

    desc_m = re.search(
        r'<meta\s+name="description"\s+content="([^"]*)"',
        text,
        re.IGNORECASE,
    )
    desc = html.unescape(desc_m.group(1).strip()) if desc_m else ""

    canon_m = re.search(
        r'<link\s+rel="canonical"\s+href="([^"]*)"',
        text,
        re.IGNORECASE,
    )
    canonical = canon_m.group(1).strip() if canon_m else f"{SITE}/blog/{slug}"

    cat_m = re.search(r'data-category="([^"]*)"', text)
    pub_m = re.search(r'data-published="([^"]*)"', text)
    mod_m = re.search(r'data-modified="([^"]*)"', text)

    json_ld_pub = ""
    json_ld_mod = ""
    for block in re.findall(
        r'<script[^>]*type="application/ld\+json"[^>]*>(.*?)</script>',
        text,
        re.DOTALL | re.IGNORECASE,
    ):
        try:
            data = json.loads(block)
            nodes = data.get("@graph", [data]) if isinstance(data, dict) else []
            for n in nodes:
                if isinstance(n, dict) and n.get("@type") == "TechArticle":
                    json_ld_pub = str(n.get("datePublished", "")) or json_ld_pub
                    json_ld_mod = str(n.get("dateModified", "")) or json_ld_mod
        except json.JSONDecodeError:
            pass

    pub = (pub_m.group(1) if pub_m else "") or json_ld_pub or "2026-12-22"
    mod = (mod_m.group(1) if mod_m else "") or json_ld_mod or pub
    category = cat_m.group(1) if cat_m else "Articles"

    article_m = re.search(r"<article[^>]*>(.*?)</article>", text, re.DOTALL | re.IGNORECASE)
    extractor = _TextExtractor()
    extractor.feed(article_m.group(1) if article_m else text)

    return {
        "slug": slug,
        "url": canonical,
        "path": f"/blog/{slug}",
        "title": title,
        "description": desc,
        "category": category,
        "published": pub,
        "modified": mod,
        "body_text": extractor.get_text(),
    }


def _rfc822(date_str: str) -> str:
    d = dt.date.fromisoformat(date_str)
    return format_datetime(dt.datetime(d.year, d.month, d.day, 0, 0, 0, tzinfo=dt.timezone.utc))


def _sync_and_generate() -> List[Dict[str, str]]:
    header_html = (PARTIALS / "blog-header.html").read_text(encoding="utf-8")
    footer_html = (PARTIALS / "blog-footer.html").read_text(encoding="utf-8")

    post_files = sorted(BLOG_DIR.glob("*/index.html"))
    posts: List[Dict[str, str]] = []

    for post_path in post_files:
        slug = post_path.parent.name
        raw = post_path.read_text(encoding="utf-8")
        synced = _replace_marker(raw, "PARTIAL:HEADER", header_html)
        synced = _replace_marker(synced, "PARTIAL:FOOTER", footer_html)
        post_path.write_text(synced, encoding="utf-8")
        posts.append(_extract_meta(synced, slug))

    posts.sort(key=lambda p: (p["published"], p["slug"]), reverse=True)

    # Regenerate blog/index.html
    cards_html = "\n".join(
        f'          <a class="post-card" href="{html.escape(p["path"], quote=True)}">\n'
        f'            <div class="post-meta"><span>{html.escape(p["category"])}</span>'
        f'<span aria-hidden="true">&middot;</span>'
        f'<time datetime="{html.escape(p["published"], quote=True)}">{html.escape(p["published"])}</time></div>\n'
        f'            <h2>{html.escape(p["title"])}</h2>\n'
        f'            <p>{html.escape(p["description"])}</p>\n'
        f'          </a>'
        for p in posts
    )
    blog_idx_path = BLOG_DIR / "index.html"
    blog_idx = blog_idx_path.read_text(encoding="utf-8")
    blog_idx = _replace_marker(blog_idx, "PARTIAL:HEADER", header_html)
    blog_idx = _replace_marker(blog_idx, "PARTIAL:FOOTER", footer_html)
    blog_idx = _replace_marker(blog_idx, "AUTO:POST_LIST", cards_html)
    blog_idx_path.write_text(blog_idx, encoding="utf-8")

    # Regenerate sitemap.xml
    latest_mod = max((p["modified"] for p in posts), default="2026-12-22")
    sm_entries = [
        f"  <url>\n    <loc>{SITE}/</loc>\n    <lastmod>{latest_mod}</lastmod>\n    <priority>1.0</priority>\n  </url>",
        f"  <url>\n    <loc>{SITE}/blog</loc>\n    <lastmod>{latest_mod}</lastmod>\n    <priority>0.8</priority>\n  </url>",
    ]
    for p in posts:
        sm_entries.append(
            f"  <url>\n    <loc>{SITE}/blog/{p['slug']}</loc>\n    <lastmod>{p['modified']}</lastmod>\n    <priority>0.7</priority>\n  </url>"
        )
    sitemap = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "\n".join(sm_entries)
        + "\n</urlset>\n"
    )
    (PUBLIC / "sitemap.xml").write_text(sitemap, encoding="utf-8")

    # Regenerate rss.xml
    rss_items = "\n".join(
        "    <item>\n"
        f"      <title>{html.escape(p['title'])}</title>\n"
        f"      <link>{SITE}/blog/{p['slug']}</link>\n"
        f"      <guid isPermaLink=\"true\">{SITE}/blog/{p['slug']}</guid>\n"
        f"      <category>{html.escape(p['category'])}</category>\n"
        f"      <pubDate>{_rfc822(p['published'])}</pubDate>\n"
        f"      <description>{html.escape(p['description'])}</description>\n"
        "    </item>"
        for p in posts
    )
    rss = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n'
        "  <channel>\n"
        "    <title>Kadambari Blog</title>\n"
        f"    <link>{SITE}/blog</link>\n"
        f'    <atom:link href="{SITE}/rss.xml" rel="self" type="application/rss+xml" />\n'
        "    <description>Comparisons, engineering deep dives, and guides for Kadambari (kadambari.xyz) — an offline, under-20 MB Rust-powered PDF-to-reflow mobile book reader for Android and iOS.</description>\n"
        "    <language>en-us</language>\n"
        f"    <lastBuildDate>{_rfc822(latest_mod)}</lastBuildDate>\n"
        + rss_items
        + "\n  </channel>\n</rss>\n"
    )
    (PUBLIC / "rss.xml").write_text(rss, encoding="utf-8")

    # Regenerate llms.txt
    llms_links = "\n".join(
        f"- [{p['title']}]({SITE}/blog/{p['slug']}): {p['description']}"
        for p in posts
    )
    llms_txt = f"""# Kadambari

> Kadambari ({SITE}) is an offline, under-20 MB Rust-powered PDF-to-reflow mobile book reader for Android and iOS. It is mobile software unrelated to Bāṇabhaṭṭa's 7th-century Sanskrit novel of the same name.

## Key Facts
- Binary size: under 20 MB ARM64 release APK (`17.0 MB` local `v0.3.0` build).
- Privacy & network: `0` `android.permission.INTERNET` permission declared in Android release builds; no accounts, no cloud sync, no analytics inside the app.
- Rendering: 100% native Flutter `TextPainter` + `CustomPainter` with zero WebViews and a 5-page LRU pool.
- Extraction & storage: pure-Rust `lopdf` text extraction, OS-native `PdfRenderer` (Android) / `PDFKit` (iOS) for X-Ray Source Peek, zstd-compressed chapters, contentless SQLite FTS5 search, and zero-disk block-compressed offline English dictionary (`kdict`).
- Formats & export: imports PDF, EPUB, DOCX, DOC, TXT, and MOBI; supports RTL & Indic scripts; exports highlights and notes to EPUB 3 and Obsidian-compatible Markdown.
- OCR note: bundled Android ML Kit OCR was removed in `v0.3.0` to cut 12.87 MB of uncompressed native bloat; use X-Ray Source Peek for image-only scans on Android.
- Source code: https://github.com/VirajRaundal/kadambari

## Pages
- [Home]({SITE}/): Product overview, interactive reader preview, privacy specs, build instructions, and direct Android APK download.
- [Blog]({SITE}/blog): Technical comparisons, binary size engineering notes, and offline reading guides.
- [RSS Feed]({SITE}/rss.xml): Valid RSS 2.0 feed for Kadambari Blog.

## Articles
{llms_links}
"""
    (PUBLIC / "llms.txt").write_text(llms_txt, encoding="utf-8")

    # Regenerate llms-full.txt
    full_sections = [
        llms_txt.strip(),
        "\n---\n\n# Full Blog Articles\n",
    ]
    for p in posts:
        full_sections.append(
            f"\n## {p['title']}\n\nURL: {SITE}/blog/{p['slug']}\nCategory: {p['category']}\nPublished: {p['published']}\nUpdated: {p['modified']}\n\n{p['body_text']}\n"
        )
    (PUBLIC / "llms-full.txt").write_text("\n".join(full_sections), encoding="utf-8")

    return posts


def _audit(posts: List[Dict[str, str]]) -> bool:
    results: List[Tuple[str, bool, str]] = []

    def check(name: str, ok: bool, detail: str = "") -> None:
        results.append((name, ok, detail))

    # 1. Zero package.json
    pkg_files = list(ROOT.rglob("package.json"))
    check("No package.json in repo", not pkg_files, str(pkg_files))

    # 2. Zero stray blog/*.html
    stray = [p for p in BLOG_DIR.glob("*.html") if p.name != "index.html"]
    check("No stray blog/*.html files", not stray, str(stray))
    check("Blog posts discovered via blog/*/index.html", len(posts) >= 3, f"found {len(posts)}")

    # 3. vercel.json valid & cleanUrls/trailingSlash configured
    try:
        vj = json.loads((ROOT / "vercel.json").read_text(encoding="utf-8"))
        vj_ok = vj.get("cleanUrls") is True and vj.get("trailingSlash") is False and vj.get("outputDirectory") == "public"
        check("vercel.json cleanUrls/trailingSlash/outputDirectory", vj_ok, json.dumps(vj)[:120])
    except Exception as exc:
        check("vercel.json valid JSON", False, str(exc))

    # 4. XML validity
    for xml_name in ("sitemap.xml", "rss.xml"):
        try:
            ET.parse(PUBLIC / xml_name)
            check(f"{xml_name} valid XML", True)
        except Exception as exc:
            check(f"{xml_name} valid XML", False, str(exc))

    # 5. HTML page checks
    public_pages = [PUBLIC / "index.html", BLOG_DIR / "index.html"] + sorted(BLOG_DIR.glob("*/index.html"))
    for page in public_pages:
        rel = page.relative_to(PUBLIC).as_posix()
        txt = page.read_text(encoding="utf-8")

        # JSON-LD blocks
        ld_blocks = re.findall(
            r'<script[^>]*type="application/ld\+json"[^>]*>(.*?)</script>',
            txt,
            re.DOTALL | re.IGNORECASE,
        )
        ld_ok = True
        ld_err = ""
        for idx, blk in enumerate(ld_blocks):
            try:
                json.loads(blk)
            except Exception as exc:
                ld_ok = False
                ld_err = f"block {idx}: {exc}"
                break
        check(f"{rel}: JSON-LD valid ({len(ld_blocks)})", ld_ok and len(ld_blocks) >= 1, ld_err)

        # Single H1, title, description, canonical
        h1_count = len(re.findall(r"<h1[\s>]", txt, re.IGNORECASE))
        check(f"{rel}: exactly one <h1>", h1_count == 1, f"count={h1_count}")

        has_title = bool(re.search(r"<title>\s*\S.*?</title>", txt, re.DOTALL | re.IGNORECASE))
        has_desc = bool(re.search(r'<meta\s+name="description"\s+content="\S[^"]*"', txt, re.IGNORECASE))
        canon_m = re.search(r'<link\s+rel="canonical"\s+href="([^"]+)"', txt, re.IGNORECASE)
        canon = canon_m.group(1) if canon_m else ""
        if rel == "index.html":
            expected_canon = f"{SITE}/"
        elif rel == "blog/index.html":
            expected_canon = f"{SITE}/blog"
        else:
            expected_canon = f"{SITE}/blog/{page.parent.name}"
        check(
            f"{rel}: title/meta/canonical",
            has_title and has_desc and canon == expected_canon,
            f"canonical={canon} expected={expected_canon}",
        )

        # Internal links have no .html or /index.html
        bad_links = []
        for href in re.findall(r'<a[^>]+href="([^"]+)"', txt, re.IGNORECASE):
            if href.startswith(("http://", "https://", "mailto:", "#")):
                continue
            if ".html" in href or href.endswith("/index"):
                bad_links.append(href)
        check(f"{rel}: no .html in internal <a> links", not bad_links, str(bad_links))

        # Root-relative assets in blog/**
        if rel.startswith("blog/"):
            bad_assets = []
            for attr_val in re.findall(r'(?:href|src)="([^"]+)"', txt, re.IGNORECASE):
                if attr_val.startswith(("http://", "https://", "mailto:", "#", "data:")):
                    continue
                if not attr_val.startswith("/"):
                    bad_assets.append(f"non-root:{attr_val}")
                    continue
                clean = attr_val.split("#", 1)[0].split("?", 1)[0]
                if clean.startswith("/_vercel/"):
                    continue
                if clean == "/":
                    resolved = PUBLIC / "index.html"
                elif (PUBLIC / clean.lstrip("/")).is_file():
                    resolved = PUBLIC / clean.lstrip("/")
                elif (PUBLIC / clean.lstrip("/") / "index.html").is_file():
                    resolved = PUBLIC / clean.lstrip("/") / "index.html"
                else:
                    bad_assets.append(f"missing:{attr_val}")
                    continue
                if not resolved.exists():
                    bad_assets.append(f"missing:{attr_val}")
            check(f"{rel}: all local href/src root-relative & resolve", not bad_assets, str(bad_assets))

    failed = 0
    for name, ok, detail in results:
        status = "PASS" if ok else "FAIL"
        if not ok:
            failed += 1
        suffix = f" ({detail})" if detail and not ok else ""
        print(f"[{status}] {name}{suffix}")

    print(f"\nAudit complete: {len(results) - failed}/{len(results)} checks passed.")
    return failed == 0


def main() -> int:
    posts = _sync_and_generate()
    ok = _audit(posts)
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())

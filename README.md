# Vellum Website

Static, zero-tracker landing page for **[Vellum](https://github.com/VirajRaundal/vellum)** — the air-gapped, open-source offline reader for PDF, Word (`DOCX`/`DOC`), EPUB, TXT, and MOBI.

## Deploy to Cloudflare Pages
1. Connect this repository (`VirajRaundal/vellum-web`) in **Cloudflare Dashboard → Workers & Pages → Create → Pages**.
2. Set:
   - **Production branch:** `main`
   - **Framework preset:** `None`
   - **Build command:** *(leave blank)*
   - **Build output directory:** `/` *(root directory)*
3. Click **Save and Deploy**.

All APK downloads resolve straight from the main app repository’s [GitHub Releases](https://github.com/VirajRaundal/vellum/releases) so static assets stay tiny and well under Cloudflare Pages' 25 MiB per-file limit.

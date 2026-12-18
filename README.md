# Kadambari Website

Static, zero-tracker landing page for **[Kadambari](https://github.com/VirajRaundal/kadambari)**, an offline reader for PDF, Word (`DOCX`/`DOC`), EPUB, TXT, and MOBI.

## Deploy to Cloudflare Pages
1. Connect your website repository (`VirajRaundal/kadambari-web` or `VirajRaundal/vellum-web`) in **Cloudflare Dashboard → Workers & Pages → Create → Pages**.
2. Set:
   - **Production branch:** `main`
   - **Framework preset:** `None`
   - **Build command:** *(leave blank)*
   - **Build output directory:** `/` *(root directory)*
3. Click **Save and Deploy**.

All APK downloads resolve straight from the main app repository’s [GitHub Releases](https://github.com/VirajRaundal/kadambari/releases) so static assets stay tiny and well under Cloudflare Pages' 25 MiB per-file limit.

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

## Activate Support & Sponsor Slots
1. In your payment dashboard, create:
   - A one-time / pay-what-you-want support link -> replace `pdt_REPLACE_WITH_YOUR_PRODUCT_ID` on `#dodo-support-btn` in `index.html`.
   - A monthly subscription link for sponsor slots -> replace `SPONSOR_CONFIG.checkoutUrl` (and adjust `priceLabel` if desired) in `app.js`.
2. When a supporter reserves a slot, add `{ name, tagline, url, logo }` to `SPONSOR_CONFIG.slots` in `app.js` and push to `main`.



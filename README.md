# Kadambari Website

Static, zero-tracker landing page for **[Kadambari](https://github.com/VirajRaundal/kadambari)**, an offline reader for PDF, Word (`DOCX`/`DOC`), EPUB, TXT, and MOBI.

## Deploy to Cloudflare Pages
1. Connect your website repository (`VirajRaundal/kadambari-web`) in **Cloudflare Dashboard → Workers & Pages → Create → Pages**.
2. Set:
   - **Production branch:** `main`
   - **Framework preset:** `None`
   - **Build command:** *(leave blank)*
   - **Build output directory:** `/` *(root directory)*
3. Click **Save and Deploy**.

All APK downloads resolve straight from the main app repository’s [GitHub Releases](https://github.com/VirajRaundal/kadambari/releases) so static assets stay tiny and well under Cloudflare Pages' 25 MiB per-file limit.

## Enable Anonymous Site Stats (Optional)
The site includes privacy-first Cloudflare Pages Functions (`functions/api/e.js` and `functions/api/stats.js`) that count only **visits**, **APK downloads**, **GitHub clicks**, **Support clicks**, and **country/region** as daily aggregates — no cookies, no IP addresses, no third-party scripts, and DNT/GPC respected. Until configured, `/api/e` safely returns `204` with no errors.

1. In **Cloudflare Dashboard → Storage & Databases → D1 SQL Database**, create a database (e.g. `kadambari-stats`).
2. Open its **Console** tab and run the contents of [`schema.sql`](schema.sql).
3. In your Pages project → **Settings → Bindings**, add a **D1 database binding** named `STATS_DB` pointing to that database.
4. In **Settings → Variables and Secrets**, add an encrypted secret named `STATS_TOKEN` (any long random string), then redeploy.
5. View your stats anytime at `https://<your-site>/api/stats?token=<STATS_TOKEN>` (append `&format=json` for raw JSON, or `&days=7` / `&days=all`).

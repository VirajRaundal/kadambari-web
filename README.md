# Kadambari Website

Static, privacy-first landing page for **[Kadambari](https://github.com/VirajRaundal/kadambari)**, an offline reader for PDF, Word (`DOCX`/`DOC`), EPUB, TXT, and MOBI.

## Deploy to Cloudflare (Workers with Static Assets)
1. Connect `VirajRaundal/kadambari-web` in **Cloudflare Dashboard → Workers & Pages → Create**.
2. Keep the default deploy command: `npx wrangler deploy` *(reads [`wrangler.jsonc`](wrangler.jsonc) automatically)*.
3. Make sure `"name"` in `wrangler.jsonc` matches your Worker name in the Cloudflare dashboard.
4. Click **Deploy**.

All APK downloads resolve straight from the main app repository’s [GitHub Releases](https://github.com/VirajRaundal/kadambari/releases) so static assets stay tiny.

## Enable Anonymous Site Stats (Optional)
`src/worker.js` routes `POST /api/e` and `GET /api/stats` to [`src/api/e.js`](src/api/e.js) and [`src/api/stats.js`](src/api/stats.js). They count only **visits**, **APK downloads**, **GitHub clicks**, **Support clicks**, and **country/region** as daily aggregates — no cookies, no IP addresses, no third-party scripts, and DNT/GPC respected. Until configured, `/api/e` safely returns `204` with no errors.

1. In **Cloudflare Dashboard → Storage & Databases → D1 SQL Database**, create a database (e.g. `kadambari-stats`).
2. Open its **Console** tab and run the contents of [`schema.sql`](schema.sql).
3. In your Worker → **Settings → Bindings**, add a **D1 database binding** named `STATS_DB` pointing to that database.
4. In **Settings → Variables and Secrets**, add an encrypted secret named `STATS_TOKEN` (any long random string), then redeploy.
5. View your stats anytime at `https://<your-site>/api/stats?token=<STATS_TOKEN>` (append `&format=json` for raw JSON, or `&days=7` / `&days=all`).

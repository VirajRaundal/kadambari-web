const SECURITY_HEADERS = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
};

const regionNames = typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function'
  ? new Intl.DisplayNames(['en'], { type: 'region' })
  : null;

/**
 * Constant-time UTF-8 string comparison.
 * @param {string} a
 * @param {string} b
 * @returns {boolean}
 */
function safeEqual(a, b) {
  const enc = new TextEncoder();
  const ba = enc.encode(a);
  const bb = enc.encode(b);
  if (ba.length !== bb.length) return false;
  let diff = 0;
  for (let i = 0; i < ba.length; i += 1) diff |= ba[i] ^ bb[i];
  return diff === 0;
}

/**
 * @param {string} code
 * @returns {string}
 */
function countryLabel(code) {
  if (!code || code === 'Unknown') return 'Unknown';
  try {
    return regionNames?.of(code) || code;
  } catch {
    return code;
  }
}

/**
 * @param {unknown} value
 * @returns {string}
 */
function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * @param {number} part
 * @param {number} total
 * @returns {string}
 */
function pct(part, total) {
  if (!total) return '0%';
  return `${((part / total) * 100).toFixed(1)}%`;
}

/**
 * Private aggregate stats endpoint.
 * Requires STATS_TOKEN env secret passed via Authorization: Bearer <token> or ?token=<token>.
 *
 * @param {{ request: Request, env: { STATS_DB?: any, STATS_TOKEN?: string } }} context
 * @returns {Promise<Response>}
 */
export async function onRequestGet(context) {
  const { request, env } = context;
  const expected = env?.STATS_TOKEN || '';
  if (!expected || !env?.STATS_DB) {
    return new Response('Not Found', { status: 404, headers: SECURITY_HEADERS });
  }

  const url = new URL(request.url);
  const auth = request.headers.get('authorization') || '';
  const bearer = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  const provided = bearer || url.searchParams.get('token') || '';
  if (!provided || !safeEqual(provided, expected)) {
    return new Response('Not Found', { status: 404, headers: SECURITY_HEADERS });
  }

  const daysParam = url.searchParams.get('days') || '30';
  const showAll = daysParam === 'all';
  const days = showAll ? null : Math.min(365, Math.max(1, Number.parseInt(daysParam, 10) || 30));
  const since = days
    ? new Date(Date.now() - (days - 1) * 86400000).toISOString().slice(0, 10)
    : null;

  const where = since ? 'WHERE day >= ?' : '';
  const bindArgs = since ? [since] : [];

  const [totalsRes, geoRes, dailyRes] = await Promise.all([
    env.STATS_DB.prepare(`SELECT event, SUM(count) AS total FROM stats ${where} GROUP BY event`)
      .bind(...bindArgs)
      .all(),
    env.STATS_DB.prepare(
      `SELECT country, region, event, SUM(count) AS total
       FROM stats ${where}
       GROUP BY country, region, event`,
    )
      .bind(...bindArgs)
      .all(),
    env.STATS_DB.prepare(
      `SELECT day, event, SUM(count) AS total
       FROM stats ${where}
       GROUP BY day, event
       ORDER BY day DESC`,
    )
      .bind(...bindArgs)
      .all(),
  ]);

  const totals = { visit: 0, github: 0, support: 0, download: 0 };
  for (const row of totalsRes.results || []) {
    if (row.event in totals) totals[row.event] = Number(row.total) || 0;
  }

  /** @type {Map<string, { country: string, countryName: string, region: string, visit: number, github: number, support: number, download: number }>} */
  const geoMap = new Map();
  for (const row of geoRes.results || []) {
    const country = String(row.country || 'Unknown');
    const region = String(row.region || '');
    const key = `${country}::${region}`;
    let entry = geoMap.get(key);
    if (!entry) {
      entry = { country, countryName: countryLabel(country), region, visit: 0, github: 0, support: 0, download: 0 };
      geoMap.set(key, entry);
    }
    if (row.event in entry) entry[row.event] = Number(row.total) || 0;
  }
  const regions = [...geoMap.values()].sort(
    (a, b) => (b.visit - a.visit) || (b.download - a.download) || a.countryName.localeCompare(b.countryName),
  );

  /** @type {Map<string, { day: string, visit: number, github: number, support: number, download: number }>} */
  const dayMap = new Map();
  for (const row of dailyRes.results || []) {
    const day = String(row.day || '');
    let entry = dayMap.get(day);
    if (!entry) {
      entry = { day, visit: 0, github: 0, support: 0, download: 0 };
      dayMap.set(day, entry);
    }
    if (row.event in entry) entry[row.event] = Number(row.total) || 0;
  }
  const daily = [...dayMap.values()].sort((a, b) => b.day.localeCompare(a.day));

  const payload = {
    range: showAll ? 'all' : `${days}d`,
    since: since || null,
    totals,
    regions,
    daily,
  };

  if (url.searchParams.get('format') === 'json' || (request.headers.get('accept') || '').includes('application/json')) {
    return new Response(JSON.stringify(payload, null, 2), {
      headers: { ...SECURITY_HEADERS, 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  const rangeLink = (value, label) => {
    const next = new URL(url.toString());
    next.searchParams.set('days', value);
    const active = daysParam === value ? ' class="active"' : '';
    return `<a${active} href="${esc(next.pathname + next.search)}">${esc(label)}</a>`;
  };

  const geoRows = regions.length
    ? regions.map((r) => `
        <tr>
          <td>${esc(r.countryName)}${r.region ? ` <span class="muted">&middot; ${esc(r.region)}</span>` : ''}</td>
          <td class="num">${r.visit}</td>
          <td class="num">${r.download}</td>
          <td class="num">${r.github}</td>
          <td class="num">${r.support}</td>
        </tr>`).join('')
    : '<tr><td colspan="5" class="muted">No events recorded yet.</td></tr>';

  const dayRows = daily.length
    ? daily.map((d) => `
        <tr>
          <td>${esc(d.day)}</td>
          <td class="num">${d.visit}</td>
          <td class="num">${d.download}</td>
          <td class="num">${d.github}</td>
          <td class="num">${d.support}</td>
        </tr>`).join('')
    : '<tr><td colspan="5" class="muted">No daily data yet.</td></tr>';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex,nofollow" />
  <title>Kadambari &middot; Anonymous Site Stats</title>
  <style>
    :root { color-scheme: light dark; --bg: #faf6f0; --card: #fffdf9; --ink: #1e1a16; --muted: #6f665c; --line: #e5dccf; --accent: #9a3f1d; }
    @media (prefers-color-scheme: dark) {
      :root { --bg: #151210; --card: #1e1a16; --ink: #f2ece4; --muted: #a69a8d; --line: #332c25; --accent: #e0a458; }
    }
    * { box-sizing: border-box; }
    body { margin: 0; padding: 28px 18px 64px; font: 15px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: var(--bg); color: var(--ink); }
    .wrap { max-width: 820px; margin: 0 auto; }
    header { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 12px; margin-bottom: 20px; }
    h1 { margin: 0; font-size: 1.45rem; letter-spacing: -0.02em; }
    .sub { color: var(--muted); font-size: 0.9rem; margin: 4px 0 0; }
    .ranges { display: flex; gap: 6px; }
    .ranges a { text-decoration: none; color: var(--muted); border: 1px solid var(--line); padding: 5px 11px; border-radius: 999px; font-size: 0.85rem; }
    .ranges a.active { color: var(--ink); border-color: var(--accent); background: var(--card); font-weight: 600; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; margin-bottom: 24px; }
    .card { background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 16px; }
    .label { color: var(--muted); font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.06em; }
    .big { font-size: 2rem; font-weight: 700; line-height: 1.15; margin-top: 6px; font-variant-numeric: tabular-nums; }
    .rate { color: var(--accent); font-size: 0.85rem; margin-top: 4px; }
    h2 { font-size: 1.05rem; margin: 26px 0 10px; }
    .table-wrap { background: var(--card); border: 1px solid var(--line); border-radius: 14px; overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; min-width: 420px; }
    th, td { padding: 10px 14px; text-align: left; border-bottom: 1px solid var(--line); font-variant-numeric: tabular-nums; }
    tr:last-child td { border-bottom: none; }
    th { font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--muted); }
    .num { text-align: right; }
    .muted { color: var(--muted); }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div>
        <h1>Kadambari Site Stats</h1>
        <p class="sub">Aggregate, cookieless counts only. No IPs or personal attribution stored.</p>
      </div>
      <nav class="ranges" aria-label="Date range">
        ${rangeLink('7', '7d')}
        ${rangeLink('30', '30d')}
        ${rangeLink('90', '90d')}
        ${rangeLink('all', 'All')}
      </nav>
    </header>

    <section class="grid">
      <div class="card"><div class="label">Visits</div><div class="big">${totals.visit}</div><div class="rate">${esc(payload.range)}</div></div>
      <div class="card"><div class="label">Downloads</div><div class="big">${totals.download}</div><div class="rate">${pct(totals.download, totals.visit)} of visits</div></div>
      <div class="card"><div class="label">GitHub Clicks</div><div class="big">${totals.github}</div><div class="rate">${pct(totals.github, totals.visit)} of visits</div></div>
      <div class="card"><div class="label">Support Clicks</div><div class="big">${totals.support}</div><div class="rate">${pct(totals.support, totals.visit)} of visits</div></div>
    </section>

    <h2>By Country / Region</h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Region</th><th class="num">Visits</th><th class="num">Downloads</th><th class="num">GitHub</th><th class="num">Support</th></tr></thead>
        <tbody>${geoRows}</tbody>
      </table>
    </div>

    <h2>By Day</h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Date (UTC)</th><th class="num">Visits</th><th class="num">Downloads</th><th class="num">GitHub</th><th class="num">Support</th></tr></thead>
        <tbody>${dayRows}</tbody>
      </table>
    </div>
  </div>
</body>
</html>`;

  return new Response(html, {
    headers: { ...SECURITY_HEADERS, 'Content-Type': 'text/html; charset=utf-8' },
  });
}

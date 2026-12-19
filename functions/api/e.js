/** @type {ReadonlySet<string>} */
const ALLOWED_EVENTS = new Set(['visit', 'github', 'support', 'download']);
const BOT_RE = /bot|crawler|spider|preview|lighthouse|headless|curl|wget|python-requests|go-http-client/i;
const NO_CONTENT = { 'Cache-Control': 'no-store' };

/**
 * Anonymous, cookieless event counter for Cloudflare Pages + D1.
 * Records only (day, event, country, region, count). Never reads or stores IPs.
 *
 * @param {{ request: Request, env: { STATS_DB?: any } }} context
 * @returns {Promise<Response>}
 */
export async function onRequestPost(context) {
  const { request, env } = context;

  // Reject cross-origin browser posts.
  const origin = request.headers.get('origin');
  if (origin) {
    try {
      if (new URL(origin).origin !== new URL(request.url).origin) {
        return new Response(null, { status: 403, headers: NO_CONTENT });
      }
    } catch {
      return new Response(null, { status: 403, headers: NO_CONTENT });
    }
  }

  const ua = request.headers.get('user-agent') || '';
  if (!ua || BOT_RE.test(ua)) {
    return new Response(null, { status: 204, headers: NO_CONTENT });
  }

  // Gracefully no-op until STATS_DB is bound in Cloudflare Pages settings.
  if (!env || !env.STATS_DB) {
    return new Response(null, { status: 204, headers: NO_CONTENT });
  }

  let event = '';
  try {
    const body = await request.json();
    event = typeof body?.event === 'string' ? body.event.trim() : '';
  } catch {
    return new Response(null, { status: 400, headers: NO_CONTENT });
  }

  if (!ALLOWED_EVENTS.has(event)) {
    return new Response(null, { status: 400, headers: NO_CONTENT });
  }

  const cf = /** @type {{ country?: string, region?: string } | undefined} */ (
    /** @type {any} */ (request).cf
  );
  const day = new Date().toISOString().slice(0, 10);
  const country = typeof cf?.country === 'string' && /^[A-Z]{2}$/.test(cf.country)
    ? cf.country
    : 'Unknown';
  const region = typeof cf?.region === 'string'
    ? cf.region.trim().slice(0, 64)
    : '';

  await env.STATS_DB.prepare(
    `INSERT INTO stats (day, event, country, region, count)
     VALUES (?, ?, ?, ?, 1)
     ON CONFLICT(day, event, country, region)
     DO UPDATE SET count = count + 1`,
  )
    .bind(day, event, country, region)
    .run();

  return new Response(null, { status: 204, headers: NO_CONTENT });
}

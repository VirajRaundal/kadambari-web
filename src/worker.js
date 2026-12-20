import { onRequestPost as handleEvent } from './api/e.js';
import { onRequestGet as handleStats } from './api/stats.js';

export default {
  /**
   * Cloudflare Worker entrypoint serving `/api/e`, `/api/stats`, and static
   * assets from `./public` via the `ASSETS` binding.
   *
   * @param {Request} request
   * @param {{ ASSETS: { fetch: (req: Request) => Promise<Response> }, STATS_DB?: any, STATS_TOKEN?: string }} env
   * @returns {Promise<Response>}
   */
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/e') {
      if (request.method === 'POST') return handleEvent({ request, env });
      return new Response('Method Not Allowed', { status: 405 });
    }
    if (pathname === '/api/stats') {
      if (request.method === 'GET') return handleStats({ request, env });
      return new Response('Method Not Allowed', { status: 405 });
    }
    return env.ASSETS.fetch(request);
  },
};

import { serve } from '@hono/node-server';
import { createApp } from './app.js';

const app = createApp();

// Vercel Functions / Cloudflare Workers export
export default app.fetch;

// Local dev server
if (process.env['NODE_ENV'] !== 'production') {
  const port = Number(process.env['PORT'] ?? 3001);
  serve({ fetch: app.fetch, port }, (info) => {
    console.log(`API running on http://localhost:${info.port}`);
  });
}

import { Hono } from 'hono';
import { getCookie } from 'hono/cookie';
import { config } from '../config.js';
import { verifySession } from '../lib/session.js';

export const graphqlRoute = new Hono();

graphqlRoute.post('/', async (c) => {
  const sessionCookie = getCookie(c, 'gitm_session');
  if (!sessionCookie) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  let session: { accessToken: string };
  try {
    session = await verifySession(sessionCookie, config.SESSION_SECRET);
  } catch {
    return c.json({ error: 'Invalid or expired session' }, 401);
  }

  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: 'Invalid JSON body' }, 400);
  }

  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${session.accessToken}`,
      'Content-Type': 'application/json',
      'User-Agent': 'githubmaintainer.site/1.0',
      Accept: 'application/vnd.github+json',
    },
    body: JSON.stringify(body),
  });

  // Forward rate limit headers so the frontend can display them
  const rateLimitHeaders = [
    'x-ratelimit-limit',
    'x-ratelimit-remaining',
    'x-ratelimit-reset',
    'x-ratelimit-used',
    'x-ratelimit-resource',
  ];
  for (const header of rateLimitHeaders) {
    const value = response.headers.get(header);
    if (value) c.header(header, value);
  }

  const data = await response.json() as unknown;
  return c.json(data, response.status as Parameters<typeof c.json>[1]);
});

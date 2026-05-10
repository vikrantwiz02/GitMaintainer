import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { secureHeaders } from 'hono/secure-headers';
import { config } from './config.js';
import { rateLimitMiddleware } from './middleware/rate-limit.js';
import { authRoutes } from './routes/auth.js';
import { graphqlRoute } from './routes/graphql.js';
import { healthRoute } from './routes/health.js';

export function createApp() {
  const app = new Hono().basePath('/api');

  app.use('*', logger());
  app.use('*', secureHeaders());
  app.use(
    '*',
    cors({
      origin: config.CORS_ORIGIN,
      credentials: true,
      allowMethods: ['GET', 'POST', 'OPTIONS'],
      allowHeaders: ['Content-Type'],
      exposeHeaders: [
        'x-ratelimit-limit',
        'x-ratelimit-remaining',
        'x-ratelimit-reset',
        'x-ratelimit-used',
      ],
    }),
  );

  app.route('/health', healthRoute);
  app.route('/auth', authRoutes);
  app.use('/graphql', rateLimitMiddleware);
  app.route('/graphql', graphqlRoute);

  app.notFound((c) => c.json({ error: 'Not found' }, 404));
  app.onError((err, c) => {
    console.error('Unhandled error:', err);
    return c.json({ error: 'Internal server error' }, 500);
  });

  return app;
}

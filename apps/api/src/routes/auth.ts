import { Hono } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import { config } from '../config.js';
import { exchangeCode, fetchViewer } from '../lib/github-oauth.js';
import { signSession, verifySession } from '../lib/session.js';

export const authRoutes = new Hono();

const SESSION_COOKIE = 'gitm_session';
const STATE_COOKIE = 'gitm_oauth_state';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days
const STATE_MAX_AGE = 600; // 10 minutes

authRoutes.get('/github', (c) => {
  const state = crypto.randomUUID();

  setCookie(c, STATE_COOKIE, state, {
    httpOnly: true,
    secure: config.NODE_ENV === 'production',
    sameSite: 'Lax',
    maxAge: STATE_MAX_AGE,
    path: '/',
  });

  const params = new URLSearchParams({
    client_id: config.GITHUB_CLIENT_ID,
    redirect_uri: `${config.API_URL}/api/auth/github/callback`,
    scope: 'read:user repo read:org',
    state,
  });

  return c.redirect(`https://github.com/login/oauth/authorize?${params.toString()}`);
});

authRoutes.get('/github/callback', async (c) => {
  const { code, state, error } = c.req.query();

  if (error) {
    return c.redirect(`${config.CORS_ORIGIN}/login?error=${encodeURIComponent(error)}`);
  }

  const savedState = getCookie(c, STATE_COOKIE);
  deleteCookie(c, STATE_COOKIE, { path: '/' });

  if (!code || !state || !savedState || state !== savedState) {
    return c.redirect(`${config.CORS_ORIGIN}/login?error=invalid_state`);
  }

  try {
    const accessToken = await exchangeCode(code, config.GITHUB_CLIENT_ID, config.GITHUB_CLIENT_SECRET);
    const viewer = await fetchViewer(accessToken);

    const signed = await signSession({ accessToken, login: viewer.login }, config.SESSION_SECRET);

    setCookie(c, SESSION_COOKIE, signed, {
      httpOnly: true,
      secure: config.NODE_ENV === 'production',
      sameSite: 'Lax',
      path: '/',
      maxAge: COOKIE_MAX_AGE,
    });

    return c.redirect(`${config.CORS_ORIGIN}/dashboard`);
  } catch (err) {
    console.error('OAuth callback error:', err);
    return c.redirect(`${config.CORS_ORIGIN}/login?error=oauth_failed`);
  }
});

authRoutes.get('/me', async (c) => {
  const sessionCookie = getCookie(c, SESSION_COOKIE);
  if (!sessionCookie) {
    return c.json({ user: null });
  }

  try {
    const session = await verifySession(sessionCookie, config.SESSION_SECRET);
    const viewer = await fetchViewer(session.accessToken);
    return c.json({ user: viewer });
  } catch {
    deleteCookie(c, SESSION_COOKIE, { path: '/' });
    return c.json({ user: null });
  }
});

authRoutes.post('/logout', (c) => {
  deleteCookie(c, SESSION_COOKIE, { path: '/' });
  return c.json({ ok: true });
});

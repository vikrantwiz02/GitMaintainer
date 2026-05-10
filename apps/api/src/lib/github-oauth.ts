import type { AuthUser } from '@gitm/types';

export async function exchangeCode(
  code: string,
  clientId: string,
  clientSecret: string,
): Promise<string> {
  const response = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code,
    }),
  });

  if (!response.ok) {
    throw new Error(`GitHub OAuth exchange failed: ${response.statusText}`);
  }

  const data = (await response.json()) as { access_token?: string; error?: string; error_description?: string };

  if (data.error || !data.access_token) {
    throw new Error(data.error_description ?? data.error ?? 'OAuth exchange returned no token');
  }

  return data.access_token;
}

export async function fetchViewer(accessToken: string): Promise<AuthUser> {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      'User-Agent': 'githubmaintainer.site/1.0',
    },
    body: JSON.stringify({
      query: `{
        viewer {
          login name avatarUrl email bio company url
        }
      }`,
    }),
  });

  if (!response.ok) {
    throw new Error(`GitHub viewer fetch failed: ${response.statusText}`);
  }

  const json = (await response.json()) as { data?: { viewer: AuthUser }; errors?: unknown[] };

  if (json.errors || !json.data?.viewer) {
    throw new Error('Failed to fetch viewer from GitHub');
  }

  return json.data.viewer;
}

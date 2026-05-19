const API_URL = (import.meta.env['VITE_API_URL'] as string | undefined) ?? '';

export class GitHubError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = 'GitHubError';
  }
}

export interface GraphQLResponse<T> {
  data: T;
  rateLimitRemaining: number | null;
  rateLimitReset: string | null;
}

export async function githubQuery<T>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<GraphQLResponse<T>> {
  const res = await fetch(`${API_URL}/api/graphql`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ query, variables }),
  });

  if (res.status === 401) {
    throw new GitHubError('Not authenticated', 401);
  }
  if (!res.ok) {
    throw new GitHubError(`GraphQL proxy error: ${res.statusText}`, res.status);
  }

  const rateLimitRemaining = res.headers.get('x-ratelimit-remaining');
  const rateLimitReset = res.headers.get('x-ratelimit-reset');

  const json = (await res.json()) as { data?: T; errors?: Array<{ message: string }> };
  if (json.errors?.length) {
    throw new GitHubError(json.errors[0]?.message ?? 'GraphQL error');
  }
  if (!json.data) {
    throw new GitHubError('Empty GraphQL response');
  }

  return {
    data: json.data,
    rateLimitRemaining: rateLimitRemaining ? Number(rateLimitRemaining) : null,
    rateLimitReset: rateLimitReset
      ? new Date(Number(rateLimitReset) * 1000).toISOString()
      : null,
  };
}

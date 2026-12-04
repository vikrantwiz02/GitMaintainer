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

interface RawGraphQLResponse<T> {
  data: T | null;
  errors: Array<{ message?: string; type?: string; path?: Array<string | number> }>;
  rateLimitRemaining: number | null;
  rateLimitReset: string | null;
}

async function postGraphQL<T>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<RawGraphQLResponse<T>> {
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

  const json = (await res.json()) as { data?: T | null; errors?: RawGraphQLResponse<T>['errors'] };

  return {
    data: json.data ?? null,
    errors: json.errors ?? [],
    rateLimitRemaining: rateLimitRemaining ? Number(rateLimitRemaining) : null,
    rateLimitReset: rateLimitReset
      ? new Date(Number(rateLimitReset) * 1000).toISOString()
      : null,
  };
}

/** Runs a query and throws on any GraphQL error. */
export async function githubQuery<T>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<GraphQLResponse<T>> {
  const { data, errors, rateLimitRemaining, rateLimitReset } = await postGraphQL<T>(query, variables);
  if (errors.length) {
    throw new GitHubError(errors[0]?.message ?? 'GraphQL error');
  }
  if (!data) {
    throw new GitHubError('Empty GraphQL response');
  }
  return { data, rateLimitRemaining, rateLimitReset };
}

/**
 * Runs a query and returns partial data together with any GraphQL errors,
 * for queries where some fields are expected to fail (e.g. blocked orgs).
 */
export async function githubQueryAllowErrors<T>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<RawGraphQLResponse<T>> {
  return postGraphQL<T>(query, variables);
}

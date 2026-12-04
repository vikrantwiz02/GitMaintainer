import { useState, useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ASSIGNED_ISSUES_QUERY,
  buildAssignedQuery,
  WATCHED_ISSUES_QUERY,
  buildWatchedQuery,
  PULL_REQUESTS_QUERY,
  buildAuthoredPRsQuery,
  buildReviewRequestedQuery,
} from '@gitm/github-graphql';
import type { PullRequestSearchNode, SearchResult } from '@gitm/github-graphql';
import type { GitHubIssue } from '@gitm/types';
import { useUser } from '@/features/auth/hooks/useUser';
import { githubQuery, GitHubError, type GraphQLResponse } from '@/features/github/hooks/useGitHubQuery';
import { buildDashboardItems } from '../utils/buildItems';
import type { RateLimitState } from '../types';

const REFRESH_MS = 5 * 60 * 1000;

/** GitHub search never returns more than 1,000 results, so stop there. */
const MAX_RESULTS = 1000;

type OnRateLimit = (remaining: number | null, resetAt: string | null) => void;

/**
 * Follows search pagination until the last page (or GitHub's 1,000-result cap).
 * Drops empty nodes, which search returns for items that don't match the
 * query's type fragment.
 */
async function searchAll<TNode extends { id?: string }>(
  query: string,
  queryString: string,
  onRateLimit: OnRateLimit,
): Promise<TNode[]> {
  const nodes: TNode[] = [];
  let cursor: string | null = null;

  do {
    const result: GraphQLResponse<{ search: SearchResult<TNode> }> = await githubQuery<{
      search: SearchResult<TNode>;
    }>(query, { queryString, ...(cursor ? { after: cursor } : {}) });
    onRateLimit(result.rateLimitRemaining, result.rateLimitReset);
    const { pageInfo, nodes: page } = result.data.search;
    nodes.push(...page.filter((node) => !!node?.id));
    cursor = pageInfo.hasNextPage && nodes.length < MAX_RESULTS ? pageInfo.endCursor : null;
  } while (cursor !== null);

  return nodes;
}

export function useContributions() {
  const { data: user } = useUser();
  const viewerLogin = user?.login ?? '';
  const queryClient = useQueryClient();

  const [rateLimit, setRateLimit] = useState<RateLimitState>({
    remaining: null,
    resetAt: null,
    isLimited: false,
  });

  const updateRateLimit = useCallback<OnRateLimit>((remaining, resetAt) => {
    if (remaining === null) return;
    setRateLimit({
      remaining,
      resetAt,
      isLimited: remaining < 100,
    });
    // Pause auto-refetch if rate limited
    queryClient.setQueryDefaults(['contributions'], {
      refetchInterval: remaining < 100 ? false : REFRESH_MS,
    });
  }, [queryClient]);

  const shared = {
    enabled: !!viewerLogin,
    staleTime: REFRESH_MS,
    refetchInterval: rateLimit.isLimited ? false : REFRESH_MS,
  } as const;

  const assignedQuery = useQuery({
    ...shared,
    queryKey: ['contributions', 'assigned', viewerLogin],
    queryFn: () => searchAll<GitHubIssue>(ASSIGNED_ISSUES_QUERY, buildAssignedQuery(), updateRateLimit),
  });

  const watchedQuery = useQuery({
    ...shared,
    queryKey: ['contributions', 'watched', viewerLogin],
    queryFn: () =>
      searchAll<GitHubIssue>(WATCHED_ISSUES_QUERY, buildWatchedQuery(viewerLogin), updateRateLimit),
  });

  const authoredPRsQuery = useQuery({
    ...shared,
    queryKey: ['contributions', 'authored-prs', viewerLogin],
    queryFn: () =>
      searchAll<PullRequestSearchNode>(PULL_REQUESTS_QUERY, buildAuthoredPRsQuery(), updateRateLimit),
  });

  const reviewRequestsQuery = useQuery({
    ...shared,
    queryKey: ['contributions', 'review-requests', viewerLogin],
    queryFn: () =>
      searchAll<PullRequestSearchNode>(PULL_REQUESTS_QUERY, buildReviewRequestedQuery(), updateRateLimit),
  });

  const queries = [assignedQuery, watchedQuery, authoredPRsQuery, reviewRequestsQuery];

  const items = buildDashboardItems({
    viewerLogin,
    assignedIssues: assignedQuery.data ?? [],
    watchedIssues: watchedQuery.data ?? [],
    authoredPRs: authoredPRsQuery.data ?? [],
    reviewRequestedPRs: reviewRequestsQuery.data ?? [],
  });

  const isUnauthenticated = queries.some(
    (q) => q.error instanceof GitHubError && q.error.status === 401,
  );

  function refetch() {
    for (const q of queries) void q.refetch();
  }

  return {
    items,
    isLoading: queries.some((q) => q.isLoading),
    isError: queries.some((q) => q.isError),
    isUnauthenticated,
    rateLimit,
    refetch,
    assignedCount: items.filter((i) => i.kind === 'issue' && i.isAssigned).length,
    watchedCount: items.filter((i) => i.kind === 'issue' && !i.isAssigned).length,
    prCount: items.filter((i) => i.kind === 'pr').length,
  };
}

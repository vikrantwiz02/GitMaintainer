import { useState, useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ASSIGNED_ISSUES_QUERY, buildAssignedQuery, WATCHED_ISSUES_QUERY, buildWatchedQuery } from '@gitm/github-graphql';
import type { AssignedIssuesResponse, WatchedIssuesResponse } from '@gitm/github-graphql';
import type { GitHubIssue, GitHubPR, RateLimit } from '@gitm/types';
import { STATUS_PRIORITY, STATUS_GROUPS } from '@gitm/types';
import { useUser } from '@/features/auth/hooks/useUser';
import { githubQuery, GitHubError, type GraphQLResponse } from '@/features/github/hooks/useGitHubQuery';
import { computeStatus } from '@/shared/utils/status';
import type { DashboardItem, RateLimitState } from '../types';

const EMPTY_PR_FIELDS: Pick<
  GitHubPR,
  'mergedAt' | 'headRefName' | 'repository' | 'author' | 'reviews' | 'reviewRequests' | 'comments' | 'closingIssuesReferences'
> = {
  mergedAt: null,
  headRefName: '',
  repository: { nameWithOwner: '', url: '' },
  author: { login: '' },
  reviews: { nodes: [] },
  reviewRequests: { nodes: [] },
  comments: { nodes: [] },
  closingIssuesReferences: { nodes: [] },
};

function extractLinkedPRs(issue: GitHubIssue): GitHubPR[] {
  return (issue.timelineItems?.nodes ?? [])
    .map((node) => node.source)
    .filter((source): source is GitHubPR => !!source && 'number' in source)
    .map((source) => ({ ...EMPTY_PR_FIELDS, ...source }));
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

  const updateRateLimit = useCallback((remaining: number | null, resetAt: string | null) => {
    if (remaining === null) return;
    setRateLimit({
      remaining,
      resetAt,
      isLimited: remaining < 100,
    });
    // Pause auto-refetch if rate limited
    if (remaining < 100) {
      queryClient.setQueryDefaults(['contributions'], { refetchInterval: false });
    } else {
      queryClient.setQueryDefaults(['contributions'], { refetchInterval: 5 * 60 * 1000 });
    }
  }, [queryClient]);

  const assignedQuery = useQuery({
    queryKey: ['contributions', 'assigned', viewerLogin],
    queryFn: async (): Promise<GitHubIssue[]> => {
      const allIssues: GitHubIssue[] = [];
      let cursor: string | null = null;
      const queryString = buildAssignedQuery();

      do {
        const result: GraphQLResponse<AssignedIssuesResponse> = await githubQuery<AssignedIssuesResponse>(
            ASSIGNED_ISSUES_QUERY,
            { queryString, ...(cursor ? { after: cursor } : {}) },
          );
        updateRateLimit(result.rateLimitRemaining, result.rateLimitReset);
        allIssues.push(...result.data.search.nodes);
        cursor = result.data.search.pageInfo.hasNextPage ? result.data.search.pageInfo.endCursor : null;
      } while (cursor !== null);

      return allIssues;
    },
    enabled: !!viewerLogin,
    staleTime: 5 * 60 * 1000,
    refetchInterval: rateLimit.isLimited ? false : 5 * 60 * 1000,
  });

  const watchedQuery = useQuery({
    queryKey: ['contributions', 'watched', viewerLogin],
    queryFn: async (): Promise<GitHubIssue[]> => {
      if (!viewerLogin) return [];
      const queryString = buildWatchedQuery(viewerLogin);
      const result = await githubQuery<WatchedIssuesResponse>(WATCHED_ISSUES_QUERY, {
        queryString,
      });
      updateRateLimit(result.rateLimitRemaining, result.rateLimitReset);
      return result.data.search.nodes;
    },
    enabled: !!viewerLogin,
    staleTime: 5 * 60 * 1000,
    refetchInterval: rateLimit.isLimited ? false : 5 * 60 * 1000,
  });

  const assignedIssues = assignedQuery.data ?? [];
  const watchedIssues = watchedQuery.data ?? [];

  // Build assigned issue IDs set to avoid duplicates in watched list
  const assignedIds = new Set(assignedIssues.map((i) => i.id));

  const allItems: DashboardItem[] = [
    ...assignedIssues.map((issue) => {
      const linkedPRs = extractLinkedPRs(issue);
      const computedStatus = computeStatus({ ...issue, linkedPRs }, viewerLogin, true);
      return {
        issue,
        linkedPRs,
        computedStatus,
        statusGroup: STATUS_GROUPS[computedStatus],
        isAssigned: true,
        priority: STATUS_PRIORITY[computedStatus],
      };
    }),
    ...watchedIssues
      .filter((i) => !assignedIds.has(i.id))
      .map((issue) => {
        const linkedPRs = extractLinkedPRs(issue);
        const computedStatus = computeStatus({ ...issue, linkedPRs }, viewerLogin, false);
        return {
          issue,
          linkedPRs,
          computedStatus,
          statusGroup: STATUS_GROUPS[computedStatus],
          isAssigned: false,
          priority: STATUS_PRIORITY[computedStatus],
        };
      }),
  ].sort((a, b) => a.priority - b.priority);

  const isUnauthenticated =
    (assignedQuery.error instanceof GitHubError && assignedQuery.error.status === 401) ||
    (watchedQuery.error instanceof GitHubError && watchedQuery.error.status === 401);

  function refetch() {
    void assignedQuery.refetch();
    void watchedQuery.refetch();
  }

  return {
    items: allItems,
    isLoading: assignedQuery.isLoading || watchedQuery.isLoading,
    isError: assignedQuery.isError || watchedQuery.isError,
    isUnauthenticated,
    rateLimit,
    refetch,
    assignedCount: assignedIssues.length,
    watchedCount: watchedIssues.filter((i) => !assignedIds.has(i.id)).length,
  };
}

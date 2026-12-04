import type { GitHubIssue, GitHubPR, ContributionStatus, StatusGroup } from '@gitm/types';

export interface DashboardItem {
  /** 'pr' rows come from your open PRs or review requests; `issue` then holds the PR's fields. */
  kind: 'issue' | 'pr';
  issue: GitHubIssue;
  linkedPRs: GitHubPR[];
  computedStatus: ContributionStatus;
  statusGroup: StatusGroup;
  isAssigned: boolean;
  priority: number;
}

export interface FilterState {
  repo: string;
  group: string;
  query: string;
}

export interface RateLimitState {
  remaining: number | null;
  resetAt: string | null;
  isLimited: boolean;
}

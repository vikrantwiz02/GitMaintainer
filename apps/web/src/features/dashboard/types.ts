import type { GitHubIssue, GitHubPR, ContributionStatus, StatusGroup } from '@gitm/types';

export interface DashboardItem {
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

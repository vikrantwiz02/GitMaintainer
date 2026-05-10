import type { GitHubIssue, GitHubUser, RateLimit } from '@gitm/types';

export interface PageInfo {
  hasNextPage: boolean;
  endCursor: string | null;
}

export interface SearchResult {
  pageInfo: PageInfo;
  issueCount: number;
  nodes: GitHubIssue[];
}

export interface AssignedIssuesResponse {
  viewer: GitHubUser & {
    name: string | null;
    email: string | null;
    bio: string | null;
    company: string | null;
    url: string;
  };
  search: SearchResult;
  rateLimit: RateLimit;
}

export interface WatchedIssuesResponse {
  search: SearchResult;
  rateLimit: RateLimit;
}

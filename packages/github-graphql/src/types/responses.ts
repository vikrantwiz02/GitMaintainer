import type {
  GitHubComment,
  GitHubIssue,
  GitHubLabel,
  GitHubRepository,
  GitHubReview,
  GitHubUser,
  PRState,
  RateLimit,
} from '@gitm/types';

export interface PageInfo {
  hasNextPage: boolean;
  endCursor: string | null;
}

export interface SearchResult<TNode = GitHubIssue> {
  pageInfo: PageInfo;
  issueCount: number;
  nodes: TNode[];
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

export type ReviewDecision = 'APPROVED' | 'CHANGES_REQUESTED' | 'REVIEW_REQUIRED';

/** A pull request as returned by PULL_REQUESTS_QUERY. `author` is null for deleted accounts. */
export interface PullRequestSearchNode {
  id: string;
  number: number;
  title: string;
  url: string;
  state: PRState;
  isDraft: boolean;
  merged: boolean;
  mergedAt: string | null;
  headRefName: string;
  createdAt: string;
  updatedAt: string;
  reviewDecision: ReviewDecision | null;
  repository: GitHubRepository;
  author: { login: string; avatarUrl: string } | null;
  labels: { nodes: GitHubLabel[] };
  reviews: { nodes: GitHubReview[] };
  reviewRequests: {
    nodes: Array<{
      requestedReviewer: { login?: string; name?: string } | null;
    }>;
  };
  comments: { nodes: GitHubComment[] };
  closingIssuesReferences: { nodes: Array<{ number: number }> };
}

export interface PullRequestsResponse {
  search: SearchResult<PullRequestSearchNode>;
  rateLimit: RateLimit;
}

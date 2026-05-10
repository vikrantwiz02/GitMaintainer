export interface GitHubUser {
  login: string;
  avatarUrl: string;
  name?: string | null;
}

export interface GitHubLabel {
  name: string;
  color: string;
}

export interface GitHubRepository {
  nameWithOwner: string;
  url: string;
}

export interface GitHubComment {
  author: { login: string };
  createdAt: string;
}

export type ReviewState =
  | 'APPROVED'
  | 'CHANGES_REQUESTED'
  | 'COMMENTED'
  | 'PENDING'
  | 'DISMISSED';

export interface GitHubReview {
  state: ReviewState;
  author: { login: string };
  submittedAt: string;
}

export type PRState = 'OPEN' | 'CLOSED' | 'MERGED';
export type IssueState = 'OPEN' | 'CLOSED';

export interface GitHubPR {
  id: string;
  number: number;
  title: string;
  url: string;
  state: PRState;
  isDraft: boolean;
  merged: boolean;
  mergedAt: string | null;
  headRefName: string;
  repository: GitHubRepository;
  author: { login: string };
  reviews: { nodes: GitHubReview[] };
  reviewRequests: {
    nodes: Array<{
      requestedReviewer: { login?: string; name?: string };
    }>;
  };
  comments: { nodes: GitHubComment[] };
  closingIssuesReferences: { nodes: Array<{ number: number }> };
}

export interface GitHubIssue {
  id: string;
  number: number;
  title: string;
  url: string;
  state: IssueState;
  createdAt: string;
  updatedAt: string;
  repository: GitHubRepository;
  labels: { nodes: GitHubLabel[] };
  assignees: { nodes: GitHubUser[] };
  comments: { nodes: GitHubComment[] };
  timelineItems: {
    nodes: Array<{
      source?: GitHubPR;
    }>;
  };
}

export interface RateLimit {
  limit: number;
  remaining: number;
  resetAt: string;
}

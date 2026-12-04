import type { ContributionStatus, GitHubPR, GitHubReview } from '@gitm/types';

export interface IssueInput {
  state: 'OPEN' | 'CLOSED';
  updatedAt: string;
  comments: { nodes: Array<{ author: { login: string }; createdAt: string }> };
  linkedPRs: GitHubPR[];
}

function getEffectiveReviewState(
  reviews: GitHubReview[],
): 'APPROVED' | 'CHANGES_REQUESTED' | 'PENDING' {
  const byReviewer = new Map<string, GitHubReview>();
  const sorted = [...reviews].sort(
    (a, b) => new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime(),
  );
  for (const r of sorted) {
    if (r.state === 'COMMENTED') continue;
    // GitHub returns a null author for deleted accounts.
    const reviewer = (r.author as GitHubReview['author'] | null)?.login ?? 'ghost';
    if (r.state === 'DISMISSED') {
      byReviewer.delete(reviewer);
      continue;
    }
    byReviewer.set(reviewer, r);
  }
  const states = [...byReviewer.values()].map((r) => r.state);
  if (states.includes('CHANGES_REQUESTED')) return 'CHANGES_REQUESTED';
  if (states.includes('APPROVED')) return 'APPROVED';
  return 'PENDING';
}

export function computeStatus(
  issue: IssueInput,
  viewerLogin: string,
  isAssigned: boolean,
): ContributionStatus {
  // Check merged PR before closed: a closed issue whose PR merged belongs in Done, not Closed
  const mergedPR = issue.linkedPRs.find((pr) => pr.merged);
  if (mergedPR) return 'APPROVED_MERGED';

  if (issue.state === 'CLOSED') return 'CLOSED';

  const openPRs = issue.linkedPRs.filter((pr) => pr.state === 'OPEN' && !pr.merged);
  const livePRs = openPRs.filter((pr) => !pr.isDraft);
  const draftPRs = openPRs.filter((pr) => pr.isDraft);

  if (isAssigned) {
    if (livePRs.length > 0) {
      const primaryPR = livePRs[0]!;
      const reviewState = getEffectiveReviewState(primaryPR.reviews.nodes);
      if (reviewState === 'CHANGES_REQUESTED') return 'URGENT_FIX_REQUESTED';
      if (reviewState === 'APPROVED') return 'APPROVED_READY_TO_MERGE';
      const lastPRComment = primaryPR.comments.nodes[0];
      if (lastPRComment && lastPRComment.author.login !== viewerLogin) {
        return 'WAITING_FOR_FEEDBACK';
      }
      return 'IN_REVIEW';
    }
    if (draftPRs.length > 0) return 'DRAFT_IN_PROGRESS';
    const lastIssueComment = issue.comments.nodes[0];
    if (lastIssueComment && lastIssueComment.author.login !== viewerLogin) {
      return 'ACTION_NEEDED';
    }
    return 'NEEDS_PR';
  }

  const stale = Date.now() - new Date(issue.updatedAt).getTime() > 14 * 24 * 60 * 60 * 1000;
  return stale ? 'WATCHING_STALE' : 'WATCHING';
}

export interface PullRequestInput {
  isDraft: boolean;
  /** GitHub's own review decision; null when the repo doesn't require reviews. */
  reviewDecision: 'APPROVED' | 'CHANGES_REQUESTED' | 'REVIEW_REQUIRED' | null;
  reviews: { nodes: GitHubReview[] };
  comments: { nodes: Array<{ author: { login: string } | null; createdAt: string }> };
}

/**
 * Status for a pull request shown in its own row (not via a linked issue).
 * `role` is 'reviewer' when the PR is waiting on the viewer's review.
 */
export function computePRStatus(
  pr: PullRequestInput,
  viewerLogin: string,
  role: 'author' | 'reviewer',
): ContributionStatus {
  if (role === 'reviewer') return 'REVIEW_REQUESTED';
  if (pr.isDraft) return 'DRAFT_IN_PROGRESS';

  // Prefer GitHub's decision (covers reviews older than the ones we fetch);
  // fall back to our own reading of the latest reviews when it's absent.
  const decision =
    pr.reviewDecision === 'APPROVED' || pr.reviewDecision === 'CHANGES_REQUESTED'
      ? pr.reviewDecision
      : pr.reviewDecision === null
        ? getEffectiveReviewState(pr.reviews.nodes)
        : 'PENDING';
  if (decision === 'CHANGES_REQUESTED') return 'URGENT_FIX_REQUESTED';
  if (decision === 'APPROVED') return 'APPROVED_READY_TO_MERGE';

  const lastComment = pr.comments.nodes[0];
  if (lastComment?.author && lastComment.author.login !== viewerLogin) {
    return 'WAITING_FOR_FEEDBACK';
  }
  return 'IN_REVIEW';
}

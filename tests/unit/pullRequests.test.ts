import { describe, it, expect } from 'vitest';
import type { GitHubIssue, GitHubReview } from '@gitm/types';
import type { PullRequestSearchNode } from '@gitm/github-graphql';
import { computePRStatus } from '../../apps/web/src/shared/utils/status';
import { buildDashboardItems } from '../../apps/web/src/features/dashboard/utils/buildItems';

const VIEWER = 'testuser';
const MAINTAINER = 'maintainer';

function review(state: GitHubReview['state'], author = MAINTAINER): GitHubReview {
  return { state, author: { login: author }, submittedAt: new Date().toISOString() };
}

function makePR(overrides: Partial<PullRequestSearchNode> = {}): PullRequestSearchNode {
  const now = new Date().toISOString();
  return {
    id: 'pr-1',
    number: 7,
    title: 'Add feature',
    url: 'https://github.com/org/repo/pull/7',
    state: 'OPEN',
    isDraft: false,
    merged: false,
    mergedAt: null,
    headRefName: 'feature',
    createdAt: now,
    updatedAt: now,
    reviewDecision: null,
    repository: { nameWithOwner: 'org/repo', url: 'https://github.com/org/repo' },
    author: { login: VIEWER, avatarUrl: 'https://avatars.example/me' },
    labels: { nodes: [] },
    reviews: { nodes: [] },
    reviewRequests: { nodes: [] },
    comments: { nodes: [] },
    closingIssuesReferences: { nodes: [] },
    ...overrides,
  };
}

function makeIssue(overrides: Partial<GitHubIssue> = {}): GitHubIssue {
  const now = new Date().toISOString();
  return {
    id: 'issue-1',
    number: 1,
    title: 'Bug',
    url: 'https://github.com/org/repo/issues/1',
    state: 'OPEN',
    createdAt: now,
    updatedAt: now,
    repository: { nameWithOwner: 'org/repo', url: 'https://github.com/org/repo' },
    labels: { nodes: [] },
    assignees: { nodes: [] },
    comments: { nodes: [] },
    timelineItems: { nodes: [] },
    ...overrides,
  };
}

describe('computePRStatus', () => {
  it('marks every PR waiting on your review as REVIEW_REQUESTED', () => {
    expect(computePRStatus(makePR({ isDraft: true }), VIEWER, 'reviewer')).toBe('REVIEW_REQUESTED');
  });

  it('returns DRAFT_IN_PROGRESS for your draft PR', () => {
    expect(computePRStatus(makePR({ isDraft: true }), VIEWER, 'author')).toBe('DRAFT_IN_PROGRESS');
  });

  it("trusts GitHub's CHANGES_REQUESTED decision", () => {
    const pr = makePR({ reviewDecision: 'CHANGES_REQUESTED', reviews: { nodes: [review('APPROVED')] } });
    expect(computePRStatus(pr, VIEWER, 'author')).toBe('URGENT_FIX_REQUESTED');
  });

  it("trusts GitHub's APPROVED decision", () => {
    expect(computePRStatus(makePR({ reviewDecision: 'APPROVED' }), VIEWER, 'author')).toBe(
      'APPROVED_READY_TO_MERGE',
    );
  });

  it('ignores fetched approvals while GitHub still requires a review', () => {
    const pr = makePR({ reviewDecision: 'REVIEW_REQUIRED', reviews: { nodes: [review('APPROVED')] } });
    expect(computePRStatus(pr, VIEWER, 'author')).toBe('IN_REVIEW');
  });

  it('reads the latest reviews when the repo has no review decision', () => {
    const pr = makePR({ reviewDecision: null, reviews: { nodes: [review('CHANGES_REQUESTED')] } });
    expect(computePRStatus(pr, VIEWER, 'author')).toBe('URGENT_FIX_REQUESTED');
  });

  it('does not crash on a review from a deleted account', () => {
    const ghostReview = { state: 'CHANGES_REQUESTED', author: null, submittedAt: new Date().toISOString() };
    const pr = makePR({ reviews: { nodes: [ghostReview as unknown as GitHubReview] } });
    expect(computePRStatus(pr, VIEWER, 'author')).toBe('URGENT_FIX_REQUESTED');
  });

  it("returns WAITING_FOR_FEEDBACK when someone else commented last", () => {
    const pr = makePR({
      comments: { nodes: [{ author: { login: MAINTAINER }, createdAt: new Date().toISOString() }] },
    });
    expect(computePRStatus(pr, VIEWER, 'author')).toBe('WAITING_FOR_FEEDBACK');
  });

  it('returns IN_REVIEW when the last comment is from a deleted account', () => {
    const pr = makePR({ comments: { nodes: [{ author: null, createdAt: new Date().toISOString() }] } });
    expect(computePRStatus(pr, VIEWER, 'author')).toBe('IN_REVIEW');
  });
});

describe('buildDashboardItems', () => {
  const empty = { viewerLogin: VIEWER, assignedIssues: [], watchedIssues: [], authoredPRs: [], reviewRequestedPRs: [] };

  it('adds your open PRs and review requests as PR rows', () => {
    const items = buildDashboardItems({
      ...empty,
      authoredPRs: [makePR({ id: 'mine' })],
      reviewRequestedPRs: [makePR({ id: 'theirs', author: { login: 'alice', avatarUrl: 'a.png' } })],
    });
    expect(items.map((i) => [i.issue.id, i.kind, i.computedStatus])).toEqual([
      ['theirs', 'pr', 'REVIEW_REQUESTED'],
      ['mine', 'pr', 'IN_REVIEW'],
    ]);
  });

  it("shows the PR author on review-request rows", () => {
    const [item] = buildDashboardItems({
      ...empty,
      reviewRequestedPRs: [makePR({ author: { login: 'alice', avatarUrl: 'a.png' } })],
    });
    expect(item?.issue.assignees.nodes).toEqual([{ login: 'alice', avatarUrl: 'a.png' }]);
  });

  it('skips your PR when it closes an assigned issue', () => {
    const issue = makeIssue({
      number: 1,
      timelineItems: {
        nodes: [
          { source: { ...makePR({ id: 'closer' }), author: { login: VIEWER } } },
          { source: { ...makePR({ id: 'mentions' }), author: { login: VIEWER } } },
        ],
      },
    });
    const items = buildDashboardItems({
      ...empty,
      assignedIssues: [issue],
      authoredPRs: [
        makePR({ id: 'closer', closingIssuesReferences: { nodes: [{ number: 1 }] } }),
        makePR({ id: 'mentions' }),
        makePR({ id: 'unlinked', closingIssuesReferences: { nodes: [{ number: 1 }] } }),
      ],
    });
    expect(items.map((i) => i.issue.id).sort()).toEqual(['issue-1', 'mentions', 'unlinked']);
  });

  it('always keeps a review request, even when it closes an assigned issue', () => {
    const issue = makeIssue({
      number: 1,
      timelineItems: { nodes: [{ source: { ...makePR({ id: 'theirs' }), author: { login: 'alice' } } }] },
    });
    const items = buildDashboardItems({
      ...empty,
      assignedIssues: [issue],
      reviewRequestedPRs: [
        makePR({ id: 'theirs', author: { login: 'alice', avatarUrl: 'a.png' }, closingIssuesReferences: { nodes: [{ number: 1 }] } }),
      ],
    });
    expect(items.find((i) => i.issue.id === 'theirs')?.computedStatus).toBe('REVIEW_REQUESTED');
  });

  it('lists a watched issue you are also assigned to only once', () => {
    const items = buildDashboardItems({
      ...empty,
      assignedIssues: [makeIssue({ id: 'same' })],
      watchedIssues: [makeIssue({ id: 'same' }), makeIssue({ id: 'other' })],
    });
    expect(items.filter((i) => i.issue.id === 'same')).toHaveLength(1);
    expect(items.find((i) => i.issue.id === 'same')?.isAssigned).toBe(true);
  });

  it('sorts all rows by priority', () => {
    const items = buildDashboardItems({
      ...empty,
      watchedIssues: [makeIssue({ id: 'watched' })],
      authoredPRs: [makePR({ id: 'fix', reviewDecision: 'CHANGES_REQUESTED' })],
    });
    expect(items.map((i) => i.issue.id)).toEqual(['fix', 'watched']);
  });
});

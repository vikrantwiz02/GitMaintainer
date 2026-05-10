import { describe, it, expect } from 'vitest';
import type { GitHubPR, GitHubReview } from '@gitm/types';
import { computeStatus, type IssueInput } from '../../apps/web/src/shared/utils/status';

const VIEWER = 'testuser';
const MAINTAINER = 'maintainer';

function makeReview(state: GitHubReview['state'], author = MAINTAINER, daysAgo = 0): GitHubReview {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return { state, author: { login: author }, submittedAt: d.toISOString() };
}

type PROverrides = Omit<Partial<GitHubPR>, 'reviews'> & { reviews?: GitHubReview[] };

function makePR({ reviews: reviewNodes = [], ...rest }: PROverrides = {}): GitHubPR {
  return {
    id: 'pr-1',
    number: 42,
    title: 'My PR',
    url: 'https://github.com/org/repo/pull/42',
    state: 'OPEN',
    isDraft: false,
    merged: false,
    mergedAt: null,
    headRefName: 'feature-branch',
    repository: { nameWithOwner: 'org/repo', url: 'https://github.com/org/repo' },
    author: { login: VIEWER },
    reviews: { nodes: reviewNodes },
    reviewRequests: { nodes: [] },
    comments: { nodes: [] },
    closingIssuesReferences: { nodes: [] },
    ...rest,
  };
}

function makeIssue(overrides: Partial<IssueInput> = {}): IssueInput {
  const fresh = new Date().toISOString();
  return {
    state: 'OPEN',
    updatedAt: fresh,
    comments: { nodes: [] },
    linkedPRs: [],
    ...overrides,
  };
}

function staleDate(days = 20): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

describe('computeStatus', () => {
  describe('CLOSED', () => {
    it('returns CLOSED when issue state is CLOSED regardless of anything else', () => {
      const issue = makeIssue({
        state: 'CLOSED',
        linkedPRs: [makePR({ state: 'OPEN' })],
      });
      expect(computeStatus(issue, VIEWER, true)).toBe('CLOSED');
    });
  });

  describe('APPROVED_MERGED', () => {
    it('returns APPROVED_MERGED when a linked PR is merged', () => {
      const issue = makeIssue({ linkedPRs: [makePR({ merged: true, state: 'MERGED' })] });
      expect(computeStatus(issue, VIEWER, true)).toBe('APPROVED_MERGED');
    });

    it('returns APPROVED_MERGED for watched issue with merged PR', () => {
      const issue = makeIssue({ linkedPRs: [makePR({ merged: true, state: 'MERGED' })] });
      expect(computeStatus(issue, VIEWER, false)).toBe('APPROVED_MERGED');
    });
  });

  describe('URGENT_FIX_REQUESTED (assigned + live PR + CHANGES_REQUESTED)', () => {
    it('returns URGENT_FIX_REQUESTED when a reviewer requested changes', () => {
      const pr = makePR({ reviews: [makeReview('CHANGES_REQUESTED')] });
      const issue = makeIssue({ linkedPRs: [pr] });
      expect(computeStatus(issue, VIEWER, true)).toBe('URGENT_FIX_REQUESTED');
    });

    it('CHANGES_REQUESTED from one reviewer beats APPROVED from another', () => {
      const pr = makePR({
        reviews: [
          makeReview('APPROVED', 'reviewer-a', 2),
          makeReview('CHANGES_REQUESTED', 'reviewer-b', 1),
        ],
      });
      const issue = makeIssue({ linkedPRs: [pr] });
      expect(computeStatus(issue, VIEWER, true)).toBe('URGENT_FIX_REQUESTED');
    });
  });

  describe('APPROVED_READY_TO_MERGE (assigned + live PR + all approved)', () => {
    it('returns APPROVED_READY_TO_MERGE when all reviews are APPROVED', () => {
      const pr = makePR({ reviews: [makeReview('APPROVED'), makeReview('APPROVED', 'reviewer-b')] });
      const issue = makeIssue({ linkedPRs: [pr] });
      expect(computeStatus(issue, VIEWER, true)).toBe('APPROVED_READY_TO_MERGE');
    });

    it('DISMISSED review is removed — later APPROVED wins', () => {
      const pr = makePR({
        reviews: [
          makeReview('CHANGES_REQUESTED', MAINTAINER, 3),
          makeReview('DISMISSED', MAINTAINER, 2),
          makeReview('APPROVED', MAINTAINER, 1),
        ],
      });
      const issue = makeIssue({ linkedPRs: [pr] });
      expect(computeStatus(issue, VIEWER, true)).toBe('APPROVED_READY_TO_MERGE');
    });

    it('COMMENTED review is neutral and does not affect approval state', () => {
      const pr = makePR({
        reviews: [
          makeReview('APPROVED', MAINTAINER, 1),
          makeReview('COMMENTED', 'another', 0),
        ],
      });
      const issue = makeIssue({ linkedPRs: [pr] });
      expect(computeStatus(issue, VIEWER, true)).toBe('APPROVED_READY_TO_MERGE');
    });
  });

  describe('WAITING_FOR_FEEDBACK (assigned + live PR + maintainer last commented)', () => {
    it('returns WAITING_FOR_FEEDBACK when last PR comment is from a non-viewer', () => {
      const pr = makePR({
        comments: { nodes: [{ author: { login: MAINTAINER }, createdAt: new Date().toISOString() }] },
      });
      const issue = makeIssue({ linkedPRs: [pr] });
      expect(computeStatus(issue, VIEWER, true)).toBe('WAITING_FOR_FEEDBACK');
    });

    it('returns IN_REVIEW (not WAITING_FOR_FEEDBACK) when last PR comment is from viewer', () => {
      const pr = makePR({
        comments: { nodes: [{ author: { login: VIEWER }, createdAt: new Date().toISOString() }] },
      });
      const issue = makeIssue({ linkedPRs: [pr] });
      expect(computeStatus(issue, VIEWER, true)).toBe('IN_REVIEW');
    });
  });

  describe('IN_REVIEW (assigned + live PR + no reviews yet)', () => {
    it('returns IN_REVIEW when PR is open with no reviews', () => {
      const pr = makePR();
      const issue = makeIssue({ linkedPRs: [pr] });
      expect(computeStatus(issue, VIEWER, true)).toBe('IN_REVIEW');
    });
  });

  describe('DRAFT_IN_PROGRESS (assigned + only draft PRs)', () => {
    it('returns DRAFT_IN_PROGRESS when only draft PRs exist', () => {
      const pr = makePR({ isDraft: true });
      const issue = makeIssue({ linkedPRs: [pr] });
      expect(computeStatus(issue, VIEWER, true)).toBe('DRAFT_IN_PROGRESS');
    });
  });

  describe('ACTION_NEEDED (assigned + no PR + maintainer last commented on issue)', () => {
    it('returns ACTION_NEEDED when last issue comment is from non-viewer', () => {
      const issue = makeIssue({
        comments: { nodes: [{ author: { login: MAINTAINER }, createdAt: new Date().toISOString() }] },
      });
      expect(computeStatus(issue, VIEWER, true)).toBe('ACTION_NEEDED');
    });
  });

  describe('NEEDS_PR (assigned + no PR + user has the ball)', () => {
    it('returns NEEDS_PR when assigned with no PR and no maintainer comment', () => {
      const issue = makeIssue();
      expect(computeStatus(issue, VIEWER, true)).toBe('NEEDS_PR');
    });

    it('returns NEEDS_PR when last comment is from the viewer themselves', () => {
      const issue = makeIssue({
        comments: { nodes: [{ author: { login: VIEWER }, createdAt: new Date().toISOString() }] },
      });
      expect(computeStatus(issue, VIEWER, true)).toBe('NEEDS_PR');
    });
  });

  describe('WATCHING (not assigned, recently active)', () => {
    it('returns WATCHING when not assigned and updated recently', () => {
      const issue = makeIssue({ updatedAt: new Date().toISOString() });
      expect(computeStatus(issue, VIEWER, false)).toBe('WATCHING');
    });
  });

  describe('WATCHING_STALE (not assigned, inactive for 14+ days)', () => {
    it('returns WATCHING_STALE when no activity for 20 days', () => {
      const issue = makeIssue({ updatedAt: staleDate(20) });
      expect(computeStatus(issue, VIEWER, false)).toBe('WATCHING_STALE');
    });

    it('returns WATCHING when 13 days ago (not yet stale)', () => {
      const issue = makeIssue({ updatedAt: staleDate(13) });
      expect(computeStatus(issue, VIEWER, false)).toBe('WATCHING');
    });
  });

  describe('Draft PRs do not block live PR path', () => {
    it('live PR + draft PR coexist — live PR takes precedence', () => {
      const draft = makePR({ id: 'draft', isDraft: true });
      const live = makePR({ id: 'live', isDraft: false });
      const issue = makeIssue({ linkedPRs: [draft, live] });
      expect(computeStatus(issue, VIEWER, true)).toBe('IN_REVIEW');
    });
  });

  describe('Closed PR is ignored', () => {
    it('closed PR does not trigger any review logic', () => {
      const closed = makePR({ state: 'CLOSED', merged: false });
      const issue = makeIssue({ linkedPRs: [closed] });
      // No open PRs, no draft PRs → NEEDS_PR
      expect(computeStatus(issue, VIEWER, true)).toBe('NEEDS_PR');
    });
  });
});

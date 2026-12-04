import type { GitHubComment, GitHubIssue, GitHubPR } from '@gitm/types';
import { STATUS_GROUPS, STATUS_PRIORITY } from '@gitm/types';
import type { PullRequestSearchNode } from '@gitm/github-graphql';
import { computePRStatus, computeStatus } from '../../../shared/utils/status';
import type { DashboardItem } from '../types';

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

export function extractLinkedPRs(issue: GitHubIssue): GitHubPR[] {
  return (issue.timelineItems?.nodes ?? [])
    .map((node) => node.source)
    .filter((source): source is GitHubPR => !!source && 'number' in source)
    .map((source) => ({ ...EMPTY_PR_FIELDS, ...source }));
}

type PRRole = 'author' | 'reviewer';

/** Puts a PR into the issue-shaped record the inbox rows render. */
function prAsRow(pr: PullRequestSearchNode, role: PRRole): GitHubIssue {
  const author = pr.author;
  return {
    id: pr.id,
    number: pr.number,
    title: pr.title,
    url: pr.url,
    state: pr.state === 'OPEN' ? 'OPEN' : 'CLOSED',
    createdAt: pr.createdAt,
    updatedAt: pr.updatedAt,
    repository: pr.repository,
    labels: pr.labels ?? { nodes: [] },
    // For review requests, show whose PR it is; for your own PRs that's just you.
    assignees: {
      nodes: role === 'reviewer' && author ? [{ login: author.login, avatarUrl: author.avatarUrl }] : [],
    },
    comments: {
      nodes: pr.comments.nodes.filter((c): c is GitHubComment => c.author !== null),
    },
    timelineItems: { nodes: [] },
  };
}

function toItem(
  kind: DashboardItem['kind'],
  issue: GitHubIssue,
  linkedPRs: GitHubPR[],
  computedStatus: DashboardItem['computedStatus'],
  isAssigned: boolean,
): DashboardItem {
  return {
    kind,
    issue,
    linkedPRs,
    computedStatus,
    statusGroup: STATUS_GROUPS[computedStatus],
    isAssigned,
    priority: STATUS_PRIORITY[computedStatus],
  };
}

export interface BuildItemsInput {
  viewerLogin: string;
  assignedIssues: GitHubIssue[];
  watchedIssues: GitHubIssue[];
  authoredPRs: PullRequestSearchNode[];
  reviewRequestedPRs: PullRequestSearchNode[];
}

/**
 * Merges every source into one priority-sorted inbox. Each issue or PR appears
 * once: watched issues you're assigned to, and your PRs already linked to an
 * assigned issue (whose row takes its status from that PR), are skipped.
 */
export function buildDashboardItems(input: BuildItemsInput): DashboardItem[] {
  const { viewerLogin } = input;
  const items: DashboardItem[] = [];
  const seen = new Set<string>();
  const linkedToAssigned = new Set<string>();

  for (const issue of input.assignedIssues) {
    if (seen.has(issue.id)) continue;
    seen.add(issue.id);
    const linkedPRs = extractLinkedPRs(issue);
    for (const pr of linkedPRs) linkedToAssigned.add(pr.id);
    items.push(toItem('issue', issue, linkedPRs, computeStatus({ ...issue, linkedPRs }, viewerLogin, true), true));
  }

  for (const issue of input.watchedIssues) {
    if (seen.has(issue.id)) continue;
    seen.add(issue.id);
    const linkedPRs = extractLinkedPRs(issue);
    items.push(toItem('issue', issue, linkedPRs, computeStatus({ ...issue, linkedPRs }, viewerLogin, false), false));
  }

  const prSources: Array<[PullRequestSearchNode[], PRRole]> = [
    [input.reviewRequestedPRs, 'reviewer'],
    [input.authoredPRs, 'author'],
  ];
  for (const [prs, role] of prSources) {
    for (const pr of prs) {
      if (seen.has(pr.id) || linkedToAssigned.has(pr.id)) continue;
      seen.add(pr.id);
      items.push(toItem('pr', prAsRow(pr, role), [], computePRStatus(pr, viewerLogin, role), role === 'author'));
    }
  }

  return items.sort((a, b) => a.priority - b.priority);
}

export type ContributionStatus =
  | 'URGENT_FIX_REQUESTED'
  | 'REVIEW_REQUESTED'
  | 'ACTION_NEEDED'
  | 'IN_REVIEW'
  | 'APPROVED_READY_TO_MERGE'
  | 'NEEDS_PR'
  | 'DRAFT_IN_PROGRESS'
  | 'WAITING_FOR_FEEDBACK'
  | 'APPROVED_MERGED'
  | 'WATCHING'
  | 'WATCHING_STALE'
  | 'CLOSED';

export const STATUS_PRIORITY: Record<ContributionStatus, number> = {
  URGENT_FIX_REQUESTED: 0,
  REVIEW_REQUESTED: 1,
  ACTION_NEEDED: 2,
  IN_REVIEW: 3,
  APPROVED_READY_TO_MERGE: 4,
  NEEDS_PR: 5,
  DRAFT_IN_PROGRESS: 6,
  WAITING_FOR_FEEDBACK: 7,
  APPROVED_MERGED: 8,
  WATCHING: 9,
  WATCHING_STALE: 10,
  CLOSED: 11,
};

export const STATUS_LABELS: Record<ContributionStatus, string> = {
  URGENT_FIX_REQUESTED: 'Fix Requested',
  REVIEW_REQUESTED: 'Review Requested',
  ACTION_NEEDED: 'Action Needed',
  IN_REVIEW: 'In Review',
  APPROVED_READY_TO_MERGE: 'Ready to Merge',
  NEEDS_PR: 'Needs PR',
  DRAFT_IN_PROGRESS: 'Draft WIP',
  WAITING_FOR_FEEDBACK: 'Waiting',
  APPROVED_MERGED: 'Merged',
  WATCHING: 'Watching',
  WATCHING_STALE: 'Stale',
  CLOSED: 'Closed',
};

export type StatusGroup = 'urgent' | 'in_progress' | 'waiting' | 'done' | 'watching' | 'closed';

export const STATUS_GROUPS: Record<ContributionStatus, StatusGroup> = {
  URGENT_FIX_REQUESTED: 'urgent',
  REVIEW_REQUESTED: 'urgent',
  ACTION_NEEDED: 'urgent',
  IN_REVIEW: 'in_progress',
  APPROVED_READY_TO_MERGE: 'in_progress',
  NEEDS_PR: 'in_progress',
  DRAFT_IN_PROGRESS: 'in_progress',
  WAITING_FOR_FEEDBACK: 'waiting',
  APPROVED_MERGED: 'done',
  WATCHING: 'watching',
  WATCHING_STALE: 'watching',
  CLOSED: 'closed',
};

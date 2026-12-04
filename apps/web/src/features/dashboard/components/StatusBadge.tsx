import type { ContributionStatus } from '@gitm/types';
import { STATUS_LABELS } from '@gitm/types';
import { cn } from '@/shared/utils/cn';

const STATUS_STYLES: Record<ContributionStatus, string> = {
  URGENT_FIX_REQUESTED:    'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 ring-1 ring-red-200 dark:ring-red-900',
  REVIEW_REQUESTED:        'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 ring-1 ring-orange-200 dark:ring-orange-900',
  ACTION_NEEDED:           'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 ring-1 ring-amber-200 dark:ring-amber-900',
  IN_REVIEW:               'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 ring-1 ring-blue-200 dark:ring-blue-900',
  APPROVED_READY_TO_MERGE: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 ring-1 ring-green-200 dark:ring-green-900',
  NEEDS_PR:                'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 ring-1 ring-purple-200 dark:ring-purple-900',
  DRAFT_IN_PROGRESS:       'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 ring-1 ring-slate-200 dark:ring-slate-700',
  WAITING_FOR_FEEDBACK:    'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400 ring-1 ring-cyan-200 dark:ring-cyan-900',
  APPROVED_MERGED:         'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400 ring-1 ring-violet-200 dark:ring-violet-900',
  WATCHING:                'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400 ring-1 ring-sky-200 dark:ring-sky-900',
  WATCHING_STALE:          'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400 ring-1 ring-gray-200 dark:ring-gray-700',
  CLOSED:                  'bg-gray-100 text-gray-400 dark:bg-gray-800/50 dark:text-gray-500 ring-1 ring-gray-200 dark:ring-gray-700',
};

const STATUS_DOTS: Record<ContributionStatus, string> = {
  URGENT_FIX_REQUESTED:    'bg-red-500 animate-pulse',
  REVIEW_REQUESTED:        'bg-orange-500 animate-pulse',
  ACTION_NEEDED:           'bg-amber-500 animate-pulse',
  IN_REVIEW:               'bg-blue-500',
  APPROVED_READY_TO_MERGE: 'bg-green-500',
  NEEDS_PR:                'bg-purple-500',
  DRAFT_IN_PROGRESS:       'bg-slate-400',
  WAITING_FOR_FEEDBACK:    'bg-cyan-500',
  APPROVED_MERGED:         'bg-violet-500',
  WATCHING:                'bg-sky-500',
  WATCHING_STALE:          'bg-gray-400',
  CLOSED:                  'bg-gray-300',
};

interface StatusBadgeProps {
  status: ContributionStatus;
  showDot?: boolean;
}

export function StatusBadge({ status, showDot = true }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap',
        STATUS_STYLES[status],
      )}
    >
      {showDot && <span className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', STATUS_DOTS[status])} />}
      {STATUS_LABELS[status]}
    </span>
  );
}

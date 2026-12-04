import type { DashboardItem } from '../types';
import { StatusBadge } from './StatusBadge';
import { LinkedPRList } from './LinkedPRBadge';
import { AvatarStack } from '@/shared/components/Avatar';
import { formatRelative } from '@/shared/utils/date';
import { cn } from '@/shared/utils/cn';

interface IssueRowProps {
  item: DashboardItem;
}

const GROUP_ACCENT: Record<string, string> = {
  urgent:      'border-l-2 border-l-red-400 dark:border-l-red-500',
  in_progress: 'border-l-2 border-l-blue-400 dark:border-l-blue-500',
  waiting:     'border-l-2 border-l-amber-400 dark:border-l-amber-500',
  done:        'border-l-2 border-l-violet-400 dark:border-l-violet-500',
  watching:    'border-l-2 border-l-sky-300 dark:border-l-sky-600',
  closed:      'border-l-2 border-l-gray-200 dark:border-l-gray-700',
};

export function IssueRow({ item }: IssueRowProps) {
  const { kind, issue, linkedPRs, computedStatus, statusGroup } = item;
  const titleStr = issue.title.length > 90 ? issue.title.slice(0, 90) + '…' : issue.title;
  const labels = issue.labels?.nodes ?? [];
  const assignees = issue.assignees?.nodes ?? [];

  return (
    <div
      className={cn(
        'group flex items-start gap-4 px-5 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors border-b border-gray-100 dark:border-gray-800/60 last:border-b-0',
        GROUP_ACCENT[statusGroup] ?? '',
      )}
    >
      {/* Status badge — fixed, never wraps */}
      <div className="flex-shrink-0 w-32 pt-px">
        <StatusBadge status={computedStatus} />
      </div>

      {/* Repo + issue number — fixed width, mono */}
      <div className="flex-shrink-0 w-48 pt-px hidden sm:block">
        <a
          href={issue.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-mono text-gray-400 dark:text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors truncate block"
        >
          {issue.repository.nameWithOwner}
          <span className="text-gray-300 dark:text-gray-600">#{issue.number}</span>
        </a>
      </div>

      {/* Title + labels — fills remaining space */}
      <div className="flex-1 min-w-0 pt-px">
        <div className="flex items-center gap-1.5 min-w-0">
          {kind === 'pr' && (
            <span
              title="Pull request"
              className="flex-shrink-0 px-1 rounded text-[10px] font-mono font-semibold leading-tight bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400"
            >
              PR
            </span>
          )}
          <a
            href={issue.url}
            target="_blank"
            rel="noopener noreferrer"
            title={issue.title}
            className="min-w-0 text-sm text-gray-800 dark:text-gray-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors line-clamp-1 font-medium"
          >
            {titleStr}
          </a>
        </div>
        {labels.length > 0 && (
          <div className="flex gap-1 mt-1.5 flex-wrap">
            {labels.slice(0, 5).map((label) => (
              <span
                key={label.name}
                className="inline-block px-1.5 py-px rounded-full text-[10px] font-medium leading-tight"
                style={{
                  backgroundColor: `#${label.color}20`,
                  color: `#${label.color}`,
                  border: `1px solid #${label.color}35`,
                }}
              >
                {label.name}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Linked PRs — fixed */}
      <div className="flex-shrink-0 w-24 pt-px">
        <LinkedPRList prs={linkedPRs} max={2} />
      </div>

      {/* Assignees — fixed */}
      <div className="flex-shrink-0 pt-px">
        {assignees.length > 0 && (
          <AvatarStack users={assignees} max={3} size="xs" />
        )}
      </div>

      {/* Time — fixed, right-aligned */}
      <div className="flex-shrink-0 w-14 pt-px text-right">
        <span className="text-xs text-gray-400 dark:text-gray-500 tabular-nums">
          {formatRelative(issue.updatedAt)}
        </span>
      </div>
    </div>
  );
}

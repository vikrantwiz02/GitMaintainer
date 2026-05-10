import type { GitHubPR } from '@gitm/types';
import { cn } from '@/shared/utils/cn';

interface LinkedPRBadgeProps {
  pr: GitHubPR;
}

const PR_STYLES = {
  draft: 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400',
  open: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  merged: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400',
  closed: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
};

const PR_ICONS = {
  draft: '○',
  open: '●',
  merged: '⬤',
  closed: '✕',
};

function getPRVariant(pr: GitHubPR): 'draft' | 'open' | 'merged' | 'closed' {
  if (pr.merged) return 'merged';
  if (pr.isDraft) return 'draft';
  if (pr.state === 'OPEN') return 'open';
  return 'closed';
}

export function LinkedPRBadge({ pr }: LinkedPRBadgeProps) {
  const variant = getPRVariant(pr);

  return (
    <a
      href={pr.url}
      target="_blank"
      rel="noopener noreferrer"
      title={pr.title}
      className={cn(
        'inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-mono font-medium transition-opacity hover:opacity-80',
        PR_STYLES[variant],
      )}
      onClick={(e) => e.stopPropagation()}
    >
      <span>{PR_ICONS[variant]}</span>
      <span>#{pr.number}</span>
    </a>
  );
}

interface LinkedPRListProps {
  prs: GitHubPR[];
  max?: number;
}

export function LinkedPRList({ prs, max = 3 }: LinkedPRListProps) {
  if (prs.length === 0) return null;
  const visible = prs.slice(0, max);
  const overflow = prs.length - max;

  return (
    <div className="flex items-center gap-1 flex-wrap">
      {visible.map((pr) => (
        <LinkedPRBadge key={pr.id} pr={pr} />
      ))}
      {overflow > 0 && (
        <span className="text-xs text-gray-400">+{overflow}</span>
      )}
    </div>
  );
}

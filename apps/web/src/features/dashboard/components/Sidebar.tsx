import { useState } from 'react';
import type { DashboardItem, FilterState, RateLimitState } from '../types';
import { cn } from '@/shared/utils/cn';

const STATUS_GROUPS = [
  { id: 'urgent',      label: 'Urgent',      icon: '🔴', pulse: true  },
  { id: 'in_progress', label: 'In Progress', icon: '🔵', pulse: false },
  { id: 'waiting',     label: 'Waiting',     icon: '🟡', pulse: false },
  { id: 'done',        label: 'Done',        icon: '🟢', pulse: false },
  { id: 'watching',    label: 'Watching',    icon: '👁',  pulse: false },
  { id: 'closed',      label: 'Closed',      icon: '⬜',  pulse: false },
] as const;

interface SidebarProps {
  items: DashboardItem[];
  filters: FilterState;
  setFilter: (key: keyof FilterState, value: string) => void;
  clearFilters: () => void;
  rateLimit: RateLimitState;
  assignedCount: number;
  watchedCount: number;
}

interface NavItemProps {
  icon: string;
  label: string;
  count: number;
  active: boolean;
  expanded: boolean;
  pulse?: boolean;
  onClick: () => void;
}

function NavItem({ icon, label, count, active, expanded, pulse = false, onClick }: NavItemProps) {
  return (
    <button
      onClick={onClick}
      title={!expanded ? `${label} (${count})` : undefined}
      className={cn(
        'w-full flex items-center rounded-md text-sm transition-all duration-150',
        expanded ? 'gap-2.5 px-2.5 py-1.5' : 'justify-center px-2 py-2',
        active
          ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white font-medium'
          : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/60 hover:text-gray-800 dark:hover:text-gray-200',
      )}
    >
      <span className={cn('flex-shrink-0 leading-none', pulse && count > 0 ? 'animate-pulse-slow' : '')} style={{ fontSize: 13 }}>
        {icon}
      </span>
      {expanded && (
        <>
          <span className="flex-1 text-left truncate">{label}</span>
          {count > 0 && (
            <span
              className={cn(
                'flex-shrink-0 text-xs tabular-nums font-mono',
                active ? 'text-gray-600 dark:text-gray-400' : 'text-gray-400 dark:text-gray-600',
              )}
            >
              {count}
            </span>
          )}
        </>
      )}
    </button>
  );
}

export function Sidebar({
  items,
  filters,
  setFilter,
  clearFilters,
  rateLimit,
  assignedCount,
  watchedCount,
}: SidebarProps) {
  const [expanded, setExpanded] = useState(true);

  const groupCounts = Object.fromEntries(
    STATUS_GROUPS.map((g) => [g.id, items.filter((i) => i.statusGroup === g.id).length]),
  ) as Record<string, number>;

  const repos = [...new Set(items.map((i) => i.issue.repository.nameWithOwner))]
    .sort()
    .map((name) => ({
      name,
      count: items.filter((i) => i.issue.repository.nameWithOwner === name).length,
    }));

  const isAllActive = !filters.group && !filters.repo;
  const pct =
    rateLimit.remaining !== null ? Math.min(100, Math.round((rateLimit.remaining / 5000) * 100)) : null;

  return (
    <aside
      className={cn(
        'flex-shrink-0 flex flex-col border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-y-auto overflow-x-hidden transition-[width] duration-200',
        expanded ? 'w-56' : 'w-12',
      )}
    >
      {/* Header row: label + collapse toggle */}
      <div
        className={cn(
          'flex-shrink-0 flex items-center h-10 border-b border-gray-100 dark:border-gray-800/80',
          expanded ? 'px-3 justify-between' : 'justify-center',
        )}
      >
        {expanded && (
          <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 dark:text-gray-600 select-none">
            Inbox
          </span>
        )}
        <button
          onClick={() => setExpanded((e) => !e)}
          className="p-1 rounded text-gray-400 dark:text-gray-600 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          title={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            {expanded ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            )}
          </svg>
        </button>
      </div>

      {/* Status group navigation */}
      <div className={cn('py-2', expanded ? 'px-2' : 'px-1.5')}>
        <NavItem
          icon="⚡"
          label="All"
          count={items.length}
          active={isAllActive}
          expanded={expanded}
          onClick={clearFilters}
        />

        {STATUS_GROUPS.map((g) => {
          const count = groupCounts[g.id] ?? 0;
          if (count === 0) return null;
          return (
            <NavItem
              key={g.id}
              icon={g.icon}
              label={g.label}
              count={count}
              active={filters.group === g.id && !filters.repo}
              expanded={expanded}
              pulse={g.pulse}
              onClick={() => {
                setFilter('group', g.id);
                setFilter('repo', '');
              }}
            />
          );
        })}
      </div>

      {/* Repositories — only when expanded */}
      {expanded && repos.length > 0 && (
        <div className="border-t border-gray-100 dark:border-gray-800/80 py-2 px-2">
          <p className="px-2.5 mb-1.5 text-[10px] font-bold uppercase tracking-widest text-gray-400 dark:text-gray-600 select-none">
            Repos
          </p>
          {repos.map(({ name, count }) => {
            const active = filters.repo === name;
            const slash = name.indexOf('/');
            const owner = slash >= 0 ? name.slice(0, slash) : '';
            const repo = slash >= 0 ? name.slice(slash + 1) : name;
            return (
              <button
                key={name}
                title={name}
                onClick={() => {
                  setFilter('repo', name);
                  setFilter('group', '');
                }}
                className={cn(
                  'w-full flex items-center gap-1 px-2.5 py-1.5 rounded-md text-sm transition-colors',
                  active
                    ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white font-medium'
                    : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/60 hover:text-gray-800 dark:hover:text-gray-200',
                )}
              >
                <span className="flex-1 text-left truncate min-w-0 text-xs">
                  <span className="text-gray-400 dark:text-gray-600">{owner}/</span>
                  <span>{repo}</span>
                </span>
                <span
                  className={cn(
                    'flex-shrink-0 text-xs tabular-nums font-mono',
                    active ? 'text-gray-600 dark:text-gray-400' : 'text-gray-400 dark:text-gray-600',
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Spacer */}
      <div className="flex-1" />

      {/* Bottom: assigned/watching summary + rate limit + shortcut hint */}
      {expanded && (
        <div className="border-t border-gray-100 dark:border-gray-800/80 px-3 py-3 space-y-3">
          {/* Counts */}
          <div className="flex items-center justify-between text-[10px] text-gray-400 dark:text-gray-600">
            <span>{assignedCount} assigned</span>
            <span>·</span>
            <span>{watchedCount} watching</span>
          </div>

          {/* Rate limit */}
          {pct !== null && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] uppercase tracking-wider font-bold text-gray-400 dark:text-gray-600">
                  API quota
                </span>
                <span
                  className={cn(
                    'text-[10px] tabular-nums font-mono',
                    rateLimit.isLimited ? 'text-red-500' : 'text-gray-400 dark:text-gray-600',
                  )}
                >
                  {rateLimit.remaining?.toLocaleString()} / 5k
                </span>
              </div>
              <div className="h-1 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                <div
                  className={cn(
                    'h-full rounded-full transition-all',
                    pct > 20 ? 'bg-green-500' : pct > 5 ? 'bg-amber-500' : 'bg-red-500',
                  )}
                  style={{ width: `${pct}%` }}
                />
              </div>
              {rateLimit.isLimited && rateLimit.resetAt && (
                <p className="mt-1 text-[10px] text-red-500 dark:text-red-400">
                  Paused · resets {new Date(rateLimit.resetAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              )}
            </div>
          )}

          {/* Keyboard hint */}
          <p className="text-[10px] text-gray-400 dark:text-gray-600 leading-relaxed">
            <kbd className="font-mono bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded text-[9px] text-gray-500 dark:text-gray-400">
              ?
            </kbd>{' '}
            shortcuts{' · '}
            <kbd className="font-mono bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded text-[9px] text-gray-500 dark:text-gray-400">
              R
            </kbd>{' '}
            refresh{' · '}
            <kbd className="font-mono bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded text-[9px] text-gray-500 dark:text-gray-400">
              D
            </kbd>{' '}
            dark
          </p>
        </div>
      )}
    </aside>
  );
}

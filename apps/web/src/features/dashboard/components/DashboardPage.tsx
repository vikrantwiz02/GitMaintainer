import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { useContributions } from '../hooks/useContributions';
import { useOrgAccess } from '../hooks/useOrgAccess';
import { useFilters } from '../hooks/useFilters';
import { PriorityInbox } from './PriorityInbox';
import { Sidebar } from './Sidebar';
import { RateLimitBar } from './RateLimitBar';
import { RefreshButton } from './RefreshButton';
import { OrgAccessBanner } from './OrgAccessBanner';
import { DashboardSkeleton } from '@/shared/components/Skeleton';
import { Footer } from '@/shared/components/Footer';
import { ErrorBoundary } from '@/shared/components/ErrorBoundary';
import { KeyboardHelp } from '@/shared/components/KeyboardHelp';
import { useKeyboard } from '@/shared/hooks/useKeyboard';
import { useTheme } from '@/shared/hooks/useTheme';
import { useUser } from '@/features/auth/hooks/useUser';
import { useAuth } from '@/features/auth/hooks/useAuth';
import type { DashboardItem } from '../types';
import { cn } from '@/shared/utils/cn';

function applyFilters(
  items: DashboardItem[],
  filters: { repo: string; group: string; query: string },
): DashboardItem[] {
  return items.filter((item) => {
    if (filters.group && item.statusGroup !== filters.group) return false;
    if (filters.repo && item.issue.repository.nameWithOwner !== filters.repo) return false;
    if (filters.query) {
      const q = filters.query.toLowerCase();
      if (!item.issue.title.toLowerCase().includes(q)) return false;
    }
    return true;
  });
}

export function DashboardPage() {
  const [helpOpen, setHelpOpen] = useState(false);
  const { theme, toggle: toggleTheme } = useTheme();
  const { data: user } = useUser();
  const { logout } = useAuth();
  const { filters, setFilter, selectGroup, selectRepo, clearFilters, hasActiveFilters } = useFilters();
  const {
    items,
    isLoading,
    isError,
    rateLimit,
    refetch,
    assignedCount,
    watchedCount,
    prCount,
  } = useContributions();
  const { blockedOrgs } = useOrgAccess();

  const isRefreshing = isLoading && items.length > 0;

  useKeyboard({
    R: () => { refetch(); toast.success('Refreshed'); },
    '?': () => setHelpOpen(true),
    Escape: () => setHelpOpen(false),
    D: () => toggleTheme(),
  });

  useEffect(() => {
    if (rateLimit.isLimited && rateLimit.resetAt) {
      toast.warning(
        `Rate limit low — auto-refresh paused until ${new Date(rateLimit.resetAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`,
        { id: 'rate-limit', duration: Infinity },
      );
    }
  }, [rateLimit.isLimited, rateLimit.resetAt]);

  const filteredItems = applyFilters(items, filters);

  return (
    <div className="h-screen flex flex-col bg-gray-50 dark:bg-gray-950 overflow-hidden">

      {/* ── TOP HEADER ───────────────────────────────────────────────── */}
      <header className="flex-shrink-0 h-12 flex items-center gap-3 px-4 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 z-30">
        {/* Logo */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="text-base leading-none">⚡</span>
          <span className="font-bold text-sm text-gray-900 dark:text-white tracking-tight">
            GitMaintainer
          </span>
        </div>

        {/* Search — fills available horizontal space, max width capped */}
        <div className="flex-1 flex justify-start max-w-sm">
          <div className="relative w-full">
            <svg
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="search"
              placeholder="Search issues and PRs…"
              value={filters.query}
              onChange={(e) => setFilter('query', e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-sm rounded-md border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
            />
          </div>
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Right controls */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <RateLimitBar rateLimit={rateLimit} />
          <RefreshButton onRefresh={refetch} isRefreshing={isRefreshing} />

          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode (D)`}
            className="w-7 h-7 flex items-center justify-center rounded-md text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-sm"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>

          {/* User */}
          {user && (
            <div className="flex items-center gap-2 pl-2 border-l border-gray-200 dark:border-gray-800">
              <img
                src={user.avatarUrl}
                alt={user.login}
                className="w-6 h-6 rounded-full ring-1 ring-gray-200 dark:ring-gray-700"
              />
              <span className="hidden lg:block text-xs text-gray-600 dark:text-gray-400 font-medium">
                @{user.login}
              </span>
              <button
                onClick={() => void logout()}
                className="text-xs text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      </header>

      {/* ── BODY: sidebar + main ──────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">

        {/* Sidebar */}
        <Sidebar
          items={items}
          filters={filters}
          selectGroup={selectGroup}
          selectRepo={selectRepo}
          clearFilters={clearFilters}
          rateLimit={rateLimit}
          assignedCount={assignedCount}
          watchedCount={watchedCount}
          prCount={prCount}
        />

        {/* Main content */}
        <main className="flex-1 min-w-0 overflow-y-auto flex flex-col">

          {/* Rate limit warning banner */}
          {rateLimit.isLimited && rateLimit.resetAt && (
            <div className="flex items-center gap-2 px-6 py-2 bg-amber-50 dark:bg-amber-900/20 border-b border-amber-200 dark:border-amber-800 text-xs text-amber-700 dark:text-amber-400">
              <span>⚠</span>
              <span>
                Rate limited — showing cached data. Auto-refresh resumes at{' '}
                {new Date(rateLimit.resetAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.
              </span>
            </div>
          )}

          <OrgAccessBanner orgs={blockedOrgs} />

          {/* Content area — flex-1 so footer is pushed to viewport bottom */}
          <div className="flex-1 px-6 py-4">

            {/* Toolbar row: item count + clear filters */}
            <div className="flex items-center justify-between mb-4 min-h-[24px]">
              <span className="text-xs text-gray-400 dark:text-gray-500">
                {isLoading && items.length === 0 ? (
                  'Loading…'
                ) : (
                  <>
                    {filteredItems.length} item{filteredItems.length !== 1 ? 's' : ''}
                    {hasActiveFilters && <span className="text-gray-300 dark:text-gray-600"> · filtered</span>}
                  </>
                )}
              </span>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className={cn(
                    'text-xs flex items-center gap-1 text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-200 transition-colors',
                  )}
                >
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Clear filters
                </button>
              )}
            </div>

            {/* Inbox / skeleton / error */}
            {isLoading && items.length === 0 ? (
              <DashboardSkeleton />
            ) : isError && items.length === 0 ? (
              <div className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-8 text-center">
                <p className="text-red-700 dark:text-red-400 font-medium">Failed to load contributions</p>
                <p className="text-sm text-red-600 dark:text-red-500 mt-1">
                  Check your connection or GitHub&apos;s status page.
                </p>
                <button
                  onClick={refetch}
                  className="mt-4 text-sm text-red-700 dark:text-red-400 underline hover:no-underline"
                >
                  Try again
                </button>
              </div>
            ) : (
              <ErrorBoundary>
                <PriorityInbox items={filteredItems} />
              </ErrorBoundary>
            )}
          </div>

          <Footer />
        </main>
      </div>

      <KeyboardHelp open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}

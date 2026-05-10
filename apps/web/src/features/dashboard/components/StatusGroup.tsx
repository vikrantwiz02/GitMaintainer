import { useState } from 'react';
import type { DashboardItem } from '../types';
import { IssueRow } from './IssueRow';
import { cn } from '@/shared/utils/cn';
import { ErrorBoundary } from '@/shared/components/ErrorBoundary';

interface StatusGroupProps {
  label: string;
  icon: string;
  items: DashboardItem[];
  defaultOpen?: boolean;
  accentClass?: string;
}

export function StatusGroup({
  label,
  icon,
  items,
  defaultOpen = true,
  accentClass = '',
}: StatusGroupProps) {
  const [open, setOpen] = useState(defaultOpen);

  if (items.length === 0) return null;

  return (
    <section className="rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden mb-3">
      {/* Group header */}
      <button
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'w-full flex items-center gap-2.5 px-5 py-3 text-left bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors',
          accentClass,
        )}
      >
        <span className="text-sm leading-none">{icon}</span>
        <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">{label}</span>
        <span className="ml-1 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-xs font-semibold bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
          {items.length}
        </span>
        <svg
          className={cn(
            'ml-auto w-4 h-4 text-gray-400 dark:text-gray-600 transition-transform duration-150',
            open ? 'rotate-180' : '',
          )}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Rows */}
      {open && (
        <div className="border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900/50 animate-slide-down">
          <ErrorBoundary>
            {items.map((item) => (
              <IssueRow key={item.issue.id} item={item} />
            ))}
          </ErrorBoundary>
        </div>
      )}
    </section>
  );
}

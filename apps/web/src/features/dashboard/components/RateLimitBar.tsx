import type { RateLimitState } from '../types';
import { formatResetTime } from '@/shared/utils/date';
import { cn } from '@/shared/utils/cn';

interface RateLimitBarProps {
  rateLimit: RateLimitState;
}

export function RateLimitBar({ rateLimit }: RateLimitBarProps) {
  const { remaining, resetAt, isLimited } = rateLimit;
  if (remaining === null) return null;

  const max = 5000;
  const pct = Math.round((remaining / max) * 100);
  const color =
    remaining > 1000 ? 'bg-green-500' :
    remaining > 300  ? 'bg-amber-500' :
                       'bg-red-500';

  return (
    <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
      {isLimited && resetAt && (
        <span className="text-red-500 dark:text-red-400 font-medium">
          Rate limited · resets {formatResetTime(resetAt)}
        </span>
      )}
      <div
        className="flex items-center gap-1.5"
        title={`GitHub API: ${remaining.toLocaleString()} / ${max.toLocaleString()} points remaining${resetAt ? ` · resets at ${formatResetTime(resetAt)}` : ''}`}
      >
        <div className="w-20 h-1.5 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
          <div
            className={cn('h-full rounded-full transition-all', color)}
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className={cn('font-mono tabular-nums', isLimited ? 'text-red-500' : '')}>
          {remaining.toLocaleString()}
        </span>
      </div>
    </div>
  );
}

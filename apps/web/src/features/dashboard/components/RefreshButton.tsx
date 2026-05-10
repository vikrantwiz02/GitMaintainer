import { useState, useEffect } from 'react';
import { Button } from '@/shared/components/Button';

interface RefreshButtonProps {
  onRefresh: () => void;
  isRefreshing: boolean;
}

export function RefreshButton({ onRefresh, isRefreshing }: RefreshButtonProps) {
  const [secondsUntilNext, setSecondsUntilNext] = useState(300);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsUntilNext((s) => {
        if (s <= 1) {
          return 300;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  function handleRefresh() {
    setSecondsUntilNext(300);
    onRefresh();
  }

  const mins = Math.floor(secondsUntilNext / 60);
  const secs = secondsUntilNext % 60;
  const countdown = `${mins}:${String(secs).padStart(2, '0')}`;

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-gray-400 dark:text-gray-500 tabular-nums">
        next in {countdown}
      </span>
      <Button
        variant="ghost"
        size="sm"
        onClick={handleRefresh}
        loading={isRefreshing}
        title="Refresh (R)"
      >
        <svg
          className={isRefreshing ? 'animate-spin' : ''}
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path d="M1 4v6h6M23 20v-6h-6" />
          <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15" />
        </svg>
        Refresh
      </Button>
    </div>
  );
}

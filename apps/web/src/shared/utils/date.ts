const UNITS: [string, number][] = [
  ['y', 365 * 24 * 60 * 60 * 1000],
  ['mo', 30 * 24 * 60 * 60 * 1000],
  ['d', 24 * 60 * 60 * 1000],
  ['h', 60 * 60 * 1000],
  ['m', 60 * 1000],
];

export function formatRelative(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  for (const [unit, ms] of UNITS) {
    const v = Math.floor(diff / ms);
    if (v >= 1) return `${v}${unit} ago`;
  }
  return 'just now';
}

export function isStale(iso: string, days = 14): boolean {
  return Date.now() - new Date(iso).getTime() > days * 24 * 60 * 60 * 1000;
}

export function formatAbsolute(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatResetTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

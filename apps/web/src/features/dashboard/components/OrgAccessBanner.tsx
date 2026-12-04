interface OrgAccessBannerProps {
  orgs: string[];
}

function formatList(items: string[]): string {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

/**
 * Explains why work from some organizations is missing: GitHub search hides
 * private repositories of organizations that haven't approved this app.
 */
export function OrgAccessBanner({ orgs }: OrgAccessBannerProps) {
  if (orgs.length === 0) return null;

  const plural = orgs.length > 1;

  return (
    <div
      role="status"
      className="flex items-start gap-2 px-6 py-2 bg-amber-50 dark:bg-amber-900/20 border-b border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300"
    >
      <span aria-hidden="true">⚠</span>
      <span>
        GitMaintainer can&apos;t read private repositories in{' '}
        <strong className="font-semibold">{formatList(orgs)}</strong>, so issues and PRs from{' '}
        {plural ? 'them' : 'it'} are missing. An owner of {plural ? 'each organization' : 'the organization'}{' '}
        has to approve the app (or, for SSO organizations, you need to authorize it).{' '}
        <a
          href="https://github.com/settings/applications"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:no-underline"
        >
          Check organization access
        </a>
      </span>
    </div>
  );
}

const YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="mt-12 border-t border-gray-100 dark:border-gray-800/80 bg-white dark:bg-gray-900">
      <div className="px-6 py-6 flex flex-col gap-5">

        {/* Top row: brand + links */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

          {/* Brand */}
          <div className="flex items-center gap-2">
            <span className="text-base leading-none select-none">⚡</span>
            <span className="text-sm font-bold text-gray-800 dark:text-white tracking-tight">
              GitMaintainer
            </span>
            <span className="text-xs text-gray-400 dark:text-gray-600">
              — your open-source priority inbox
            </span>
          </div>

          {/* Nav links */}
          <nav className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a
              href="https://github.com/vikrantwiz02/GitMaintainer"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
              </svg>
              Source code
            </a>

            <a
              href="https://githubstatus.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              GitHub Status
            </a>

            <a
              href="https://docs.github.com/en/graphql"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              GraphQL API docs
            </a>

            <a
              href="https://github.com/vikrantwiz02/GitMaintainer/issues/new"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              Report an issue
            </a>
          </nav>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-100 dark:border-gray-800/60" />

        {/* Bottom row: author + copyright */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <p className="text-xs text-gray-400 dark:text-gray-600">
            Built by{' '}
            <a
              href="https://github.com/vikrantwiz02"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white underline underline-offset-2 decoration-gray-300 dark:decoration-gray-700 hover:decoration-gray-500 transition-colors"
            >
              Vikrant Kumar
            </a>
          </p>

          <p className="text-xs text-gray-400 dark:text-gray-600">
            © {YEAR} GitMaintainer. Data sourced live from the GitHub GraphQL API.
          </p>
        </div>
      </div>
    </footer>
  );
}

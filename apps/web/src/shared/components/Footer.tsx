const YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="flex-shrink-0 border-t border-gray-100 dark:border-gray-800/80 bg-white dark:bg-gray-900 px-6 py-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
        <p className="text-xs text-gray-400 dark:text-gray-600">
          Built by{' '}
          <a
            href="https://github.com/vikrantwiz02"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white underline underline-offset-2 decoration-gray-300 dark:decoration-gray-600 transition-colors"
          >
            Vikrant Kumar
          </a>
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-600">
          © {YEAR} GitMaintainer
        </p>
      </div>
    </footer>
  );
}

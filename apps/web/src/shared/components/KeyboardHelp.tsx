const SHORTCUTS = [
  { key: 'R', description: 'Refresh data' },
  { key: 'D', description: 'Toggle dark mode' },
  { key: '?', description: 'Show this help' },
  { key: 'Esc', description: 'Close modals / clear search' },
];

interface KeyboardHelpProps {
  open: boolean;
  onClose: () => void;
}

export function KeyboardHelp({ open, onClose }: KeyboardHelpProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-fade-in" onClick={onClose}>
      <div
        className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 p-6 w-80 animate-slide-down"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-4">Keyboard Shortcuts</h2>
        <dl className="space-y-2">
          {SHORTCUTS.map(({ key, description }) => (
            <div key={key} className="flex items-center justify-between">
              <dt className="text-sm text-gray-600 dark:text-gray-400">{description}</dt>
              <dd>
                <kbd className="inline-flex items-center px-2 py-0.5 rounded border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-xs font-mono text-gray-700 dark:text-gray-300">
                  {key}
                </kbd>
              </dd>
            </div>
          ))}
        </dl>
        <button
          onClick={onClose}
          className="mt-5 w-full text-center text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
        >
          Press Esc to close
        </button>
      </div>
    </div>
  );
}

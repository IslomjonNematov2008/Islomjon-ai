import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Keyboard, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const SHORTCUTS = [
  { keys: ['Ctrl / ⌘', 'K'], action: 'Start a new conversation' },
  { keys: ['Ctrl / ⌘', 'B'], action: 'Toggle sidebar navigation' },
  { keys: ['Ctrl / ⌘', 'Shift', 'L'], action: 'Switch Dark / Light mode' },
  { keys: ['Ctrl / ⌘', '/'], action: 'Open keyboard shortcuts' },
  { keys: ['Enter'], action: 'Send message (when enabled)' },
  { keys: ['Shift', 'Enter'], action: 'Insert new line in composer' },
  { keys: ['Esc'], action: 'Close active dialog or drawer' },
];

export const ShortcutsModal: React.FC = () => {
  const { shortcutsOpen, setShortcutsOpen } = useApp();

  useEffect(() => {
    if (!shortcutsOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShortcutsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [shortcutsOpen, setShortcutsOpen]);

  return (
    <AnimatePresence>
      {shortcutsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="shortcuts-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setShortcutsOpen(false)}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <Keyboard className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <h2
                  id="shortcuts-title"
                  className="text-lg font-semibold text-slate-900 dark:text-white"
                >
                  Keyboard Shortcuts
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShortcutsOpen(false)}
                aria-label="Close shortcuts dialog"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800/70">
              {SHORTCUTS.map((item) => (
                <div
                  key={item.action}
                  className="py-3 flex items-center justify-between gap-4"
                >
                  <span className="text-sm text-slate-700 dark:text-slate-300">
                    {item.action}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {item.keys.map((key) => (
                      <kbd
                        key={key}
                        className="px-2 py-1 text-xs font-mono font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200"
                      >
                        {key}
                      </kbd>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

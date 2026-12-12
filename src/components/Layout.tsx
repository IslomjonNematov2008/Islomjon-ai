import React, { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, PanelLeftClose, PanelLeftOpen, Sun, Moon, Keyboard } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { ToastContainer } from './ToastContainer';
import { ShortcutsModal } from './ShortcutsModal';
import { useApp } from '../context/AppContext';

export const Layout: React.FC = () => {
  const {
    preferences,
    toggleTheme,
    showToast,
    setShortcutsOpen,
    sidebarOpen,
    setSidebarOpen,
    createConversation,
  } = useApp();

  const [desktopSidebarVisible, setDesktopSidebarVisible] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;

      const key = e.key.toLowerCase();
      if (key === 'k') {
        e.preventDefault();
        const conv = createConversation();
        navigate(`/chat/${conv.id}`);
        showToast('New conversation ready', 'Shortcut Ctrl/Cmd + K', 'info');
      } else if (key === 'b') {
        e.preventDefault();
        setDesktopSidebarVisible((v) => !v);
      } else if (e.shiftKey && key === 'l') {
        e.preventDefault();
        toggleTheme();
      } else if (e.key === '/') {
        e.preventDefault();
        setShortcutsOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [createConversation, navigate, setShortcutsOpen, showToast, toggleTheme]);

  // Derive concise context breadcrumb
  const breadcrumb = (() => {
    const path = location.pathname;
    if (path.startsWith('/tools/')) {
      const tool = path.replace('/tools/', '');
      const titles: Record<string, string> = {
        writer: 'AI Tools / Writer',
        coding: 'AI Tools / Coding',
        translator: 'AI Tools / Translator',
        summarizer: 'AI Tools / Summarizer',
        assistant: 'AI Tools / Assistant',
      };
      return titles[tool] || 'AI Tools';
    }
    if (path.startsWith('/tools')) return 'AI Tools';
    if (path.startsWith('/image-studio')) return 'Image Studio (Demo)';
    if (path.startsWith('/settings')) return 'Settings & Profile';
    return 'AI Chat Workspace';
  })();

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 dark:bg-[#060911] text-slate-900 dark:text-slate-100">
      {/* Desktop Sidebar */}
      {desktopSidebarVisible && (
        <div className="hidden lg:block h-full shrink-0">
          <Sidebar />
        </div>
      )}

      {/* Mobile / Tablet Slide-over Drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-40 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 h-full"
            >
              <Sidebar onCloseMobile={() => setSidebarOpen(false)} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full relative">
        {/* Top Workspace Bar */}
        <header className="h-16 px-4 sm:px-6 border-b border-slate-200/80 dark:border-slate-800/70 bg-white/80 dark:bg-[#060911]/85 backdrop-blur-md flex items-center justify-between gap-4 shrink-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation drawer"
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setDesktopSidebarVisible((v) => !v)}
              aria-label={desktopSidebarVisible ? 'Collapse sidebar' : 'Expand sidebar'}
              className="hidden lg:inline-flex p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {desktopSidebarVisible ? (
                <PanelLeftClose className="w-4 h-4" />
              ) : (
                <PanelLeftOpen className="w-4 h-4" />
              )}
            </button>

            <span className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">
              {breadcrumb}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShortcutsOpen(true)}
              aria-label="Keyboard shortcuts"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Keyboard className="w-4 h-4" />
              <span className="hidden sm:inline">Shortcuts</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${preferences.theme === 'dark' ? 'light' : 'dark'} mode`}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              {preferences.theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-blue-600" />
                  <span>Dark</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* Active Page Viewport */}
        <main className="flex-1 min-h-0 overflow-hidden relative">
          <Outlet />
        </main>
      </div>

      <ShortcutsModal />
      <ToastContainer />
    </div>
  );
};

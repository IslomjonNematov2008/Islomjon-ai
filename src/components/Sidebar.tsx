import React, { useMemo, useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  MessageSquare,
  Wrench,
  Image as ImageIcon,
  Settings,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface SidebarProps {
  onCloseMobile?: () => void;
}

export const BrandMark: React.FC = () => (
  <svg
    width="26"
    height="26"
    viewBox="0 0 28 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className="shrink-0"
  >
    <defs>
      <linearGradient id="islom-brand-grad" x1="2" y1="2" x2="26" y2="26" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#2563EB" />
        <stop offset="100%" stopColor="#7C3AED" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="24" height="24" rx="7" fill="url(#islom-brand-grad)" />
    <path
      d="M9.5 18.5V9.5M14 18.5V12.5M18.5 18.5V8.5"
      stroke="#FFFFFF"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
);

export const Sidebar: React.FC<SidebarProps> = ({ onCloseMobile }) => {
  const {
    conversations,
    createConversation,
    deleteConversation,
    toggleFavoriteConversation,
    preferences,
    recentTools,
  } = useApp();

  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'favorites'>('all');
  const [avatarError, setAvatarError] = useState(false);

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...conversations]
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .filter((conv) => {
        if (filterMode === 'favorites' && !conv.isFavorite) return false;
        if (!q) return true;
        const inTitle = conv.title.toLowerCase().includes(q);
        const inMessages = conv.messages.some((m) => m.content.toLowerCase().includes(q));
        return inTitle || inMessages;
      });
  }, [conversations, searchQuery, filterMode]);

  const handleNewChat = () => {
    const conv = createConversation();
    navigate(`/chat/${conv.id}`);
    onCloseMobile?.();
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    deleteConversation(id);
    if (location.pathname === `/chat/${id}`) {
      navigate('/chat');
    }
  };

  const handleFavorite = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavoriteConversation(id);
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
      isActive
        ? 'bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400'
        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
    }`;

  return (
    <aside className="flex flex-col h-full w-[272px] border-r border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#080D18] select-none">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-4 h-16 border-b border-slate-200/80 dark:border-slate-800/70 shrink-0">
        <NavLink
          to="/chat"
          onClick={onCloseMobile}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg"
        >
          <BrandMark />
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            IslomAI
          </span>
        </NavLink>

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="lg:hidden p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Primary New Chat CTA */}
      <div className="p-4 pb-3 shrink-0">
        <button
          type="button"
          onClick={handleNewChat}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 shadow-sm shadow-blue-600/20 transition-all active:scale-[0.99] whitespace-nowrap"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>New Chat</span>
        </button>
      </div>

      {/* Primary Navigation */}
      <nav aria-label="Primary sections" className="px-3 space-y-1 shrink-0">
        <NavLink
          to="/chat"
          end={false}
          onClick={onCloseMobile}
          className={({ isActive }) =>
            navLinkClass({
              isActive: isActive || location.pathname === '/',
            })
          }
        >
          <MessageSquare className="w-4 h-4 shrink-0" />
          <span>AI Chat</span>
        </NavLink>

        <NavLink to="/tools" onClick={onCloseMobile} className={navLinkClass}>
          <Wrench className="w-4 h-4 shrink-0" />
          <span>AI Tools</span>
        </NavLink>

        <NavLink to="/image-studio" onClick={onCloseMobile} className={navLinkClass}>
          <ImageIcon className="w-4 h-4 shrink-0" />
          <span>Image Studio</span>
        </NavLink>

        <NavLink to="/settings" onClick={onCloseMobile} className={navLinkClass}>
          <Settings className="w-4 h-4 shrink-0" />
          <span>Settings</span>
        </NavLink>
      </nav>

      {/* Search & Filter Controls for Chat History */}
      <div className="px-4 pt-5 pb-2 shrink-0">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search conversations..."
            aria-label="Search conversations"
            className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-colors"
          />
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              filterMode === 'all'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            All ({conversations.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('favorites')}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              filterMode === 'favorites'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Favorites ({conversations.filter((c) => c.isFavorite).length})
          </button>
        </div>
      </div>

      {/* Scrollable Chat History + Recent Tools */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-5">
        <div>
          <p className="px-2 pb-1.5 text-xs font-medium text-slate-400 dark:text-slate-500">
            Conversations
          </p>

          {filteredConversations.length === 0 ? (
            <div className="px-2 py-6 text-center">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {searchQuery || filterMode === 'favorites'
                  ? 'No matching conversations found.'
                  : 'No saved conversations yet.'}
              </p>
            </div>
          ) : (
            <ul className="space-y-1">
              {filteredConversations.map((conv) => {
                const isActive = location.pathname === `/chat/${conv.id}`;
                return (
                  <li key={conv.id}>
                    <div
                      onClick={() => {
                        navigate(`/chat/${conv.id}`);
                        onCloseMobile?.();
                      }}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          navigate(`/chat/${conv.id}`);
                          onCloseMobile?.();
                        }
                      }}
                      className={`group flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-sm cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-slate-100 dark:bg-slate-800/90 text-slate-900 dark:text-white font-medium'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900/70'
                      }`}
                    >
                      <span className="truncate flex-1 text-xs leading-5">{conv.title}</span>

                      <div className="flex items-center gap-0.5 shrink-0 opacity-75 group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={(e) => handleFavorite(e, conv.id)}
                          aria-label={conv.isFavorite ? 'Remove favorite' : 'Favorite conversation'}
                          className={`p-1 rounded hover:bg-slate-200/70 dark:hover:bg-slate-700/70 transition-colors ${
                            conv.isFavorite
                              ? 'text-amber-500'
                              : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                          }`}
                        >
                          <Star
                            className="w-3.5 h-3.5"
                            fill={conv.isFavorite ? 'currentColor' : 'none'}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleDelete(e, conv.id)}
                          aria-label="Delete conversation"
                          className="p-1 rounded text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-200/70 dark:hover:bg-slate-700/70 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {recentTools.length > 0 && (
          <div>
            <p className="px-2 pb-1.5 text-xs font-medium text-slate-400 dark:text-slate-500">
              Recent Tools
            </p>
            <ul className="space-y-1">
              {recentTools.slice(0, 3).map((tool) => (
                <li key={tool.slug}>
                  <button
                    type="button"
                    onClick={() => {
                      navigate(`/tools/${tool.slug}`);
                      onCloseMobile?.();
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-900/70 transition-colors truncate"
                  >
                    {tool.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* User Profile Footer */}
      <div className="p-3 border-t border-slate-200/80 dark:border-slate-800/70 shrink-0">
        <button
          type="button"
          onClick={() => {
            navigate('/settings');
            onCloseMobile?.();
          }}
          className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors text-left"
        >
          {!avatarError && preferences.profile.avatarUrl ? (
            <img
              src={preferences.profile.avatarUrl}
              alt={preferences.profile.name}
              referrerPolicy="no-referrer"
              onError={() => setAvatarError(true)}
              className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-600 to-violet-600 text-white text-xs font-semibold flex items-center justify-center shrink-0">
              {preferences.profile.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
              {preferences.profile.name}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {preferences.profile.role}
            </p>
          </div>
        </button>
      </div>
    </aside>
  );
};

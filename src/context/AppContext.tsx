import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import {
  ChatMessage,
  Conversation,
  DemoImageItem,
  RecentToolEntry,
  ThemeMode,
  ToastMessage,
  ToastType,
  ToolSlug,
  UserPreferences,
} from '../types/islom';

const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-welcome-arch',
    title: 'React + TypeScript Workspace Architecture',
    createdAt: '2026-12-12T09:15:00.000Z',
    updatedAt: '2026-12-12T09:16:00.000Z',
    isFavorite: true,
    messages: [
      {
        id: 'msg-1',
        role: 'user',
        content: 'How should I structure a clean React AI assistant interface ready for future API integration?',
        createdAt: '2026-12-12T09:15:00.000Z',
        wordCount: 15,
      },
      {
        id: 'msg-2',
        role: 'assistant',
        isSimulated: true,
        variantIndex: 0,
        createdAt: '2026-12-12T09:15:04.000Z',
        wordCount: 92,
        content: `### Simulated Architecture Recommendation

Keep UI components completely decoupled from transport logic by defining a single **adapter interface** (\`AIClientAdapter\`).

\`\`\`ts
export interface AIClientAdapter {
  readonly mode: 'local-demo' | 'remote-proxy';
  generateChatReply(params: {
    prompt: string;
    history: ChatMessage[];
  }): Promise<{ content: string; isSimulated: boolean }>;
}
\`\`\`

**Why this matters:**
- **Zero exposed keys:** Frontend code never imports private secrets.
- **Instant offline demo:** Swap \`LocalDemoAIAdapter\` for a \`/api/chat\` proxy adapter later in one line.
- **Predictable state:** Persistence stays isolated inside custom hooks.`,
      },
    ],
  },
  {
    id: 'conv-uzbek-greeting',
    title: 'Multilingual Greeting Across 4 Languages',
    createdAt: '2026-12-11T16:40:00.000Z',
    updatedAt: '2026-12-11T16:41:00.000Z',
    isFavorite: false,
    messages: [
      {
        id: 'msg-3',
        role: 'user',
        content: 'Show me a polite executive greeting in Uzbek, English, Russian, and Turkish.',
        createdAt: '2026-12-11T16:40:00.000Z',
        wordCount: 13,
      },
      {
        id: 'msg-4',
        role: 'assistant',
        isSimulated: true,
        variantIndex: 0,
        createdAt: '2026-12-11T16:40:03.000Z',
        wordCount: 68,
        content: `### Simulated Multilingual Output

| Language | Greeting |
| :--- | :--- |
| **Uzbek** | Assalomu alaykum! Bugun sizga qanday yordam bera olaman? |
| **English** | Hello! How can I assist you with your work today? |
| **Russian** | Здравствуйте! Чем я могу помочь вам сегодня? |
| **Turkish** | Merhaba! Bugün size nasıl yardımcı olabilirim? |`,
      },
    ],
  },
];

const INITIAL_PREFERENCES: UserPreferences = {
  theme: 'dark',
  typingAnimation: true,
  enterToSend: true,
  compactDensity: false,
  defaultLanguage: 'en',
  profile: {
    name: 'Islomjon Nematov',
    role: 'Product Architect',
    email: 'workspace@islom.ai',
    avatarUrl: '/src/assets/images/avatar_islom_user_1797080343989.jpg',
  },
};

const INITIAL_DEMO_IMAGES: DemoImageItem[] = [
  {
    id: 'demo-img-1',
    prompt: 'Contemporary glass and brushed steel research pavilion beside calm water at twilight',
    style: 'Architectural Realism',
    aspectRatio: '16:9',
    imageUrl: '/src/assets/images/demo_arch_futuristic_1797080343509.jpg',
    createdAt: '2026-12-12T08:10:00.000Z',
    isDemoPreview: true,
    isCuratedAsset: true,
  },
  {
    id: 'demo-img-2',
    prompt: 'Brushed titanium studio headphones resting on dark matte slate stone with rim lighting',
    style: 'Studio Product',
    aspectRatio: '4:3',
    imageUrl: '/src/assets/images/demo_product_audio_1797080343273.jpg',
    createdAt: '2026-12-11T19:20:00.000Z',
    isDemoPreview: true,
    isCuratedAsset: true,
  },
  {
    id: 'demo-img-3',
    prompt: 'Central Asian turquoise ceramic geometric courtyard archways in Samarkand morning light',
    style: 'Editorial Film',
    aspectRatio: '3:4',
    imageUrl: '/src/assets/images/demo_editorial_silkroad_1797080343470.jpg',
    createdAt: '2026-12-11T14:05:00.000Z',
    isDemoPreview: true,
    isCuratedAsset: true,
  },
  {
    id: 'demo-img-4',
    prompt: 'Orbital solar research satellite over Earth horizon with crisp aerospace panels',
    style: 'Technical Isometric',
    aspectRatio: '16:9',
    imageUrl: '/src/assets/images/demo_space_orbital_1797080344851.jpg',
    createdAt: '2026-12-10T11:30:00.000Z',
    isDemoPreview: true,
    isCuratedAsset: true,
  },
];

interface AppContextValue {
  conversations: Conversation[];
  setConversations: (value: Conversation[] | ((prev: Conversation[]) => Conversation[])) => void;
  createConversation: (initialTitle?: string) => Conversation;
  deleteConversation: (id: string) => void;
  toggleFavoriteConversation: (id: string) => void;
  clearAllConversations: () => void;
  preferences: UserPreferences;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  toggleTheme: () => void;
  recentTools: RecentToolEntry[];
  recordToolUsage: (slug: ToolSlug, title: string, summary: string) => void;
  demoImages: DemoImageItem[];
  addDemoImage: (item: DemoImageItem) => void;
  deleteDemoImage: (id: string) => void;
  toasts: ToastMessage[];
  showToast: (title: string, description?: string, type?: ToastType) => void;
  dismissToast: (id: string) => void;
  shortcutsOpen: boolean;
  setShortcutsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  sidebarOpen: boolean;
  setSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [conversations, setConversations] = useLocalStorage<Conversation[]>(
    'islomai_conversations',
    INITIAL_CONVERSATIONS
  );
  const [preferences, setPreferences] = useLocalStorage<UserPreferences>(
    'islomai_preferences',
    INITIAL_PREFERENCES
  );
  const [recentTools, setRecentTools] = useLocalStorage<RecentToolEntry[]>(
    'islomai_recent_tools',
    []
  );
  const [demoImages, setDemoImages] = useLocalStorage<DemoImageItem[]>(
    'islomai_demo_images',
    INITIAL_DEMO_IMAGES
  );

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Sync Tailwind v4 .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (preferences.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [preferences.theme]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (title: string, description?: string, type: ToastType = 'info') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, type }]);
      setTimeout(() => {
        dismissToast(id);
      }, 3400);
    },
    [dismissToast]
  );

  const updatePreferences = useCallback(
    (patch: Partial<UserPreferences>) => {
      setPreferences((prev) => ({
        ...prev,
        ...patch,
        profile: patch.profile ? { ...prev.profile, ...patch.profile } : prev.profile,
      }));
    },
    [setPreferences]
  );

  const toggleTheme = useCallback(() => {
    setPreferences((prev) => {
      const nextTheme: ThemeMode = prev.theme === 'dark' ? 'light' : 'dark';
      return { ...prev, theme: nextTheme };
    });
  }, [setPreferences]);

  const createConversation = useCallback(
    (initialTitle = 'New Conversation'): Conversation => {
      const now = new Date().toISOString();
      const created: Conversation = {
        id: `conv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: initialTitle,
        messages: [],
        createdAt: now,
        updatedAt: now,
        isFavorite: false,
      };
      setConversations((prev) => [created, ...prev]);
      return created;
    },
    [setConversations]
  );

  const deleteConversation = useCallback(
    (id: string) => {
      setConversations((prev) => prev.filter((c) => c.id !== id));
      showToast('Conversation deleted', 'Removed from local history.', 'info');
    },
    [setConversations, showToast]
  );

  const toggleFavoriteConversation = useCallback(
    (id: string) => {
      setConversations((prev) =>
        prev.map((c) => (c.id === id ? { ...c, isFavorite: !c.isFavorite } : c))
      );
    },
    [setConversations]
  );

  const clearAllConversations = useCallback(() => {
    setConversations([]);
    showToast('History cleared', 'All local conversations were removed.', 'info');
  }, [setConversations, showToast]);

  const recordToolUsage = useCallback(
    (slug: ToolSlug, title: string, summary: string) => {
      setRecentTools((prev) => {
        const filtered = prev.filter((item) => item.slug !== slug);
        return [
          {
            slug,
            title,
            summary,
            usedAt: new Date().toISOString(),
          },
          ...filtered,
        ].slice(0, 6);
      });
    },
    [setRecentTools]
  );

  const addDemoImage = useCallback(
    (item: DemoImageItem) => {
      setDemoImages((prev) => [item, ...prev]);
    },
    [setDemoImages]
  );

  const deleteDemoImage = useCallback(
    (id: string) => {
      setDemoImages((prev) => prev.filter((img) => img.id !== id));
      showToast('Preview removed', 'Removed from your local gallery.', 'info');
    },
    [setDemoImages, showToast]
  );

  return (
    <AppContext.Provider
      value={{
        conversations,
        setConversations,
        createConversation,
        deleteConversation,
        toggleFavoriteConversation,
        clearAllConversations,
        preferences,
        updatePreferences,
        toggleTheme,
        recentTools,
        recordToolUsage,
        demoImages,
        addDemoImage,
        deleteDemoImage,
        toasts,
        showToast,
        dismissToast,
        shortcutsOpen,
        setShortcutsOpen,
        sidebarOpen,
        setSidebarOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}

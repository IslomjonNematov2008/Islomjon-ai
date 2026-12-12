export type ThemeMode = 'dark' | 'light';

export type MessageRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: string;
  isSimulated?: boolean;
  wordCount?: number;
  variantIndex?: number;
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
  isFavorite: boolean;
}

export interface UserProfile {
  name: string;
  role: string;
  email: string;
  avatarUrl: string;
}

export interface UserPreferences {
  theme: ThemeMode;
  typingAnimation: boolean;
  enterToSend: boolean;
  compactDensity: boolean;
  defaultLanguage: SupportedLanguage;
  profile: UserProfile;
}

export type ToolSlug = 'writer' | 'coding' | 'translator' | 'summarizer' | 'assistant';

export interface RecentToolEntry {
  slug: ToolSlug;
  title: string;
  usedAt: string;
  summary: string;
}

export type WriterMode = 'article' | 'description' | 'email' | 'ideas';
export type WriterTone = 'professional' | 'visionary' | 'concise' | 'persuasive';

export type CodingStack = 'html' | 'css' | 'javascript' | 'react' | 'format';

export type SupportedLanguage = 'uz' | 'en' | 'ru' | 'tr';

export type SummaryLength = 'brief' | 'balanced' | 'detailed';

export type AssistantFocus = 'productivity' | 'study' | 'planning';

export type ImageStyle =
  | 'Architectural Realism'
  | 'Studio Product'
  | 'Editorial Film'
  | 'Technical Isometric'
  | 'Minimalist Abstract';

export type ImageAspectRatio = '16:9' | '4:3' | '1:1' | '3:4';

export interface DemoImageItem {
  id: string;
  prompt: string;
  style: ImageStyle;
  aspectRatio: ImageAspectRatio;
  imageUrl: string;
  createdAt: string;
  isDemoPreview: true;
  isCuratedAsset?: boolean;
}

export type ToastType = 'success' | 'info' | 'error';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: ToastType;
}

/**
 * Clean frontend adapter contract for future serverless/backend AI API integration.
 * Never store private API keys in frontend components; point a future RemoteAPIAdapter
 * to your secure backend proxy (e.g. POST /api/chat).
 */
export interface AIClientAdapter {
  readonly mode: 'local-demo' | 'remote-proxy';
  generateChatReply(params: {
    prompt: string;
    history: ChatMessage[];
    variantIndex?: number;
  }): Promise<{ content: string; isSimulated: boolean }>;
}

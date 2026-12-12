import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Send,
  Copy,
  Check,
  RotateCcw,
  Trash2,
  Star,
  Square,
  Download,
  Code2,
  Languages,
  FileText,
  Compass,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { aiService, countWords, deriveConversationTitle } from '../services/aiService';
import { ChatMessage } from '../types/islom';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { BrandMark } from '../components/Sidebar';

const STARTER_PROMPTS = [
  {
    icon: Code2,
    title: 'React Architecture',
    prompt: 'Write a reusable React + TypeScript hook with clean loading and error states.',
  },
  {
    icon: Languages,
    title: '4-Language Greeting',
    prompt: 'Translate an executive welcome message across Uzbek, English, Russian, and Turkish.',
  },
  {
    icon: Compass,
    title: 'Launch Roadmap',
    prompt: 'Create a 10-day strategic project execution roadmap for a new SaaS launch.',
  },
  {
    icon: FileText,
    title: 'Deep-Work Routine',
    prompt: 'Design a focused daily productivity plan for software engineers.',
  },
];

export const ChatPage: React.FC = () => {
  const { conversationId } = useParams<{ conversationId?: string }>();
  const navigate = useNavigate();
  const {
    conversations,
    setConversations,
    createConversation,
    deleteConversation,
    toggleFavoriteConversation,
    preferences,
    showToast,
  } = useApp();

  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);
  const [streamingText, setStreamingText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const abortTypingRef = useRef<boolean>(false);

  const activeConversation = conversationId
    ? conversations.find((c) => c.id === conversationId) ?? null
    : null;

  // Auto-scroll when messages update or streaming progresses
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversation?.messages.length, streamingText, isGenerating]);

  // Auto-resize composer textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [input]);

  const stopGenerating = () => {
    abortTypingRef.current = true;
    setIsGenerating(false);
  };

  const runSimulatedReply = async (
    targetConvId: string,
    userPrompt: string,
    history: ChatMessage[],
    replaceAssistantMessageId?: string,
    nextVariant = 0
  ) => {
    setErrorBanner(null);
    setIsGenerating(true);
    abortTypingRef.current = false;

    try {
      const response = await aiService.generateChatReply({
        prompt: userPrompt,
        history,
        variantIndex: nextVariant,
      });

      const assistantMsgId =
        replaceAssistantMessageId ||
        `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const timestamp = new Date().toISOString();

      if (preferences.typingAnimation) {
        setStreamingMessageId(assistantMsgId);
        setStreamingText('');

        const fullText = response.content;
        // Stream in fast smooth chunks so even long answers feel snappy (< 1.5s)
        const chunkSize = Math.max(4, Math.ceil(fullText.length / 45));
        let cursor = 0;

        while (cursor < fullText.length) {
          if (abortTypingRef.current) break;
          cursor = Math.min(fullText.length, cursor + chunkSize);
          setStreamingText(fullText.slice(0, cursor));
          await new Promise((r) => setTimeout(r, 18));
        }

        const finalText = abortTypingRef.current
          ? fullText.slice(0, Math.max(cursor, 24)) + (cursor < fullText.length ? '…' : '')
          : fullText;

        const finalizedMsg: ChatMessage = {
          id: assistantMsgId,
          role: 'assistant',
          content: finalText,
          createdAt: timestamp,
          isSimulated: response.isSimulated,
          wordCount: countWords(finalText),
          variantIndex: nextVariant,
        };

        setConversations((prev) =>
          prev.map((c) => {
            if (c.id !== targetConvId) return c;
            const exists = c.messages.some((m) => m.id === assistantMsgId);
            return {
              ...c,
              updatedAt: timestamp,
              messages: exists
                ? c.messages.map((m) => (m.id === assistantMsgId ? finalizedMsg : m))
                : [...c.messages, finalizedMsg],
            };
          })
        );
      } else {
        const finalizedMsg: ChatMessage = {
          id: assistantMsgId,
          role: 'assistant',
          content: response.content,
          createdAt: timestamp,
          isSimulated: response.isSimulated,
          wordCount: countWords(response.content),
          variantIndex: nextVariant,
        };

        setConversations((prev) =>
          prev.map((c) => {
            if (c.id !== targetConvId) return c;
            const exists = c.messages.some((m) => m.id === assistantMsgId);
            return {
              ...c,
              updatedAt: timestamp,
              messages: exists
                ? c.messages.map((m) => (m.id === assistantMsgId ? finalizedMsg : m))
                : [...c.messages, finalizedMsg],
            };
          })
        );
      }
    } catch {
      setErrorBanner('Could not generate demo response. Please try again.');
      showToast('Simulation error', 'Failed to generate local demo reply.', 'error');
    } finally {
      setStreamingMessageId(null);
      setStreamingText('');
      setIsGenerating(false);
    }
  };

  const handleSend = async (overridePrompt?: string) => {
    const text = (overridePrompt ?? input).trim();
    if (!text) {
      showToast('Empty prompt', 'Type a message before sending.', 'error');
      return;
    }
    if (isGenerating) return;

    const now = new Date().toISOString();
    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      role: 'user',
      content: text,
      createdAt: now,
      wordCount: countWords(text),
    };

    let targetId = activeConversation?.id;
    let updatedHistory: ChatMessage[] = [];

    if (!targetId) {
      const created = createConversation(deriveConversationTitle(text));
      targetId = created.id;
      updatedHistory = [userMessage];
      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetId
            ? { ...c, title: deriveConversationTitle(text), messages: [userMessage], updatedAt: now }
            : c
        )
      );
      navigate(`/chat/${targetId}`, { replace: true });
    } else {
      const existing = conversations.find((c) => c.id === targetId);
      const shouldUpdateTitle = !existing || existing.messages.length === 0;
      updatedHistory = [...(existing?.messages ?? []), userMessage];
      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetId
            ? {
                ...c,
                title: shouldUpdateTitle ? deriveConversationTitle(text) : c.title,
                messages: [...c.messages, userMessage],
                updatedAt: now,
              }
            : c
        )
      );
    }

    if (!overridePrompt) {
      setInput('');
    }

    await runSimulatedReply(targetId, text, updatedHistory);
  };

  const handleRegenerate = async (assistantMessage: ChatMessage) => {
    if (!activeConversation || isGenerating) return;
    const msgIdx = activeConversation.messages.findIndex((m) => m.id === assistantMessage.id);
    if (msgIdx <= 0) return;

    const precedingUser = [...activeConversation.messages.slice(0, msgIdx)]
      .reverse()
      .find((m) => m.role === 'user');
    if (!precedingUser) return;

    const nextVariant = (assistantMessage.variantIndex ?? 0) + 1;
    await runSimulatedReply(
      activeConversation.id,
      precedingUser.content,
      activeConversation.messages.slice(0, msgIdx),
      assistantMessage.id,
      nextVariant
    );
    showToast('Regenerated demo reply', `Showing simulated variation ${nextVariant + 1}.`, 'info');
  };

  const handleCopyMessage = async (msg: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(msg.content);
      setCopiedId(msg.id);
      showToast('Response copied', 'Markdown content copied to clipboard.', 'success');
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      showToast('Copy failed', 'Unable to access clipboard.', 'error');
    }
  };

  const handleExportConversation = () => {
    if (!activeConversation) return;
    const md = activeConversation.messages
      .map(
        (m) =>
          `## ${m.role === 'user' ? 'User' : 'IslomAI (Simulated Demo Output)'}\n\n${m.content}\n`
      )
      .join('\n---\n\n');
    const blob = new Blob([`# ${activeConversation.title}\n\n${md}`], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeConversation.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Conversation exported', 'Downloaded as Markdown (.md).', 'success');
  };

  const handleComposerKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && preferences.enterToSend) {
      e.preventDefault();
      handleSend();
    } else if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSend();
    }
  };

  const showEmptyWorkspace = !activeConversation || activeConversation.messages.length === 0;

  return (
    <div className="flex flex-col h-full w-full relative">
      {/* Subtle atmospheric dark-navy radial glow in background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-blue-600/[0.06] via-violet-600/[0.03] to-transparent dark:from-blue-500/[0.09] dark:via-violet-600/[0.04]"
      />

      {/* Active Conversation Toolbar */}
      {activeConversation && activeConversation.messages.length > 0 && (
        <div className="relative z-10 px-4 sm:px-8 py-2.5 border-b border-slate-200/70 dark:border-slate-800/70 bg-white/60 dark:bg-[#060911]/60 backdrop-blur-sm flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0 flex items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium text-slate-900 dark:text-white truncate max-w-[220px] sm:max-w-md">
              {activeConversation.title}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums whitespace-nowrap">
              {activeConversation.messages.length} messages
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => toggleFavoriteConversation(activeConversation.id)}
              aria-label="Toggle favorite conversation"
              className={`p-2 rounded-lg border border-transparent hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ${
                activeConversation.isFavorite
                  ? 'text-amber-500'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Star
                className="w-4 h-4"
                fill={activeConversation.isFavorite ? 'currentColor' : 'none'}
              />
            </button>

            <button
              type="button"
              onClick={handleExportConversation}
              aria-label="Export conversation as Markdown"
              className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Download className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                deleteConversation(activeConversation.id);
                navigate('/chat');
              }}
              aria-label="Delete conversation"
              className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Message Scroll Viewport */}
      <div className="flex-1 overflow-y-auto relative z-10">
        {showEmptyWorkspace ? (
          <div className="max-w-3xl mx-auto px-4 sm:px-8 py-10 sm:py-16 flex flex-col justify-center min-h-full">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-4"
            >
              <div className="flex items-center gap-3">
                <BrandMark />
                <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                  Local Demo Simulation Engine
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
                Your Intelligence. Your Future.
              </h1>

              <p className="text-base text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
                Explore IslomAI’s conversational assistant, developer code formatting, multilingual
                translation, and productivity workflows. All chat replies below are simulated locally
                in your browser with zero external API keys.
              </p>
            </motion.div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {STARTER_PROMPTS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => handleSend(item.prompt)}
                    className="group text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] hover:border-blue-500/50 dark:hover:border-blue-500/50 transition-all"
                  >
                    <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-900 dark:text-white">
                      <Icon className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                      <span>{item.title}</span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">
                      {item.prompt}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto px-4 sm:px-8 py-6 space-y-6">
            {activeConversation.messages.map((msg) => {
              const isUser = msg.role === 'user';
              const timeStr = new Date(msg.createdAt).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              });

              return (
                <motion.article
                  key={msg.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className={isUser ? 'flex justify-end' : 'flex justify-start'}
                >
                  {isUser ? (
                    <div className="max-w-[85%] sm:max-w-[78%] rounded-2xl bg-gradient-to-r from-blue-600 to-violet-600 text-white px-4 py-3 shadow-sm">
                      <p className="text-[15px] leading-relaxed whitespace-pre-wrap">
                        {msg.content}
                      </p>
                      <div className="mt-1.5 text-[11px] text-blue-100/80 text-right tabular-nums">
                        {timeStr}
                      </div>
                    </div>
                  ) : (
                    <div className="w-full rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0B1120] p-5">
                      <div className="flex items-center justify-between gap-4 pb-3 mb-3 border-b border-slate-100 dark:border-slate-800/70">
                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                          <span className="font-semibold text-slate-900 dark:text-white">
                            IslomAI
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-blue-600 dark:text-blue-400 font-medium">
                            Simulated AI Output
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{timeStr}</span>
                          {msg.wordCount !== undefined && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{msg.wordCount} words</span>
                            </>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleCopyMessage(msg)}
                            aria-label="Copy response"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-500" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleRegenerate(msg)}
                            disabled={isGenerating}
                            aria-label="Regenerate demo response"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors whitespace-nowrap"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Regenerate</span>
                          </button>
                        </div>
                      </div>

                      <MarkdownRenderer content={msg.content} />
                    </div>
                  )}
                </motion.article>
              );
            })}

            {/* Live Typing Stream Block */}
            {isGenerating && (
              <div className="w-full rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0B1120] p-5">
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-slate-800/70">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-slate-900 dark:text-white">IslomAI</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-blue-600 dark:text-blue-400 font-medium">
                      {streamingMessageId ? 'Simulating response...' : 'Analyzing prompt...'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={stopGenerating}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                  >
                    <Square className="w-3 h-3 fill-current" />
                    <span>Stop</span>
                  </button>
                </div>

                {streamingText ? (
                  <MarkdownRenderer content={streamingText} />
                ) : (
                  <div className="space-y-2.5 py-1">
                    <div className="h-3.5 w-3/4 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
                    <div className="h-3.5 w-1/2 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
                  </div>
                )}
              </div>
            )}

            {errorBanner && (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorBanner}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setErrorBanner(null)}
                  className="text-xs font-medium underline"
                >
                  Dismiss
                </button>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Bottom Message Composer */}
      <div className="relative z-10 px-4 sm:px-8 pb-4 pt-2 bg-gradient-to-t from-slate-50 via-slate-50/95 to-transparent dark:from-[#060911] dark:via-[#060911]/95 shrink-0">
        <div className="max-w-3xl mx-auto">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] shadow-sm focus-within:border-blue-500 dark:focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleComposerKeyDown}
              placeholder="Ask IslomAI anything (local simulated demo engine)..."
              aria-label="Message IslomAI"
              className="w-full resize-none bg-transparent px-4 pt-3.5 pb-2 text-sm sm:text-[15px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none max-h-44"
            />

            <div className="flex items-center justify-between gap-3 px-3 pb-3 pt-1">
              <div className="flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500">
                <span className="tabular-nums">{input.length} chars</span>
                <span aria-hidden="true">·</span>
                <span className="hidden sm:inline">
                  {preferences.enterToSend ? 'Enter to send' : 'Ctrl/Cmd + Enter to send'}
                </span>
              </div>

              <button
                type="button"
                onClick={() => handleSend()}
                disabled={isGenerating || !input.trim()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0"
              >
                <span>Send</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <p className="mt-2 text-center text-[11px] text-slate-400 dark:text-slate-500">
            Simulated local demo responses only · Conversations are stored privately in your browser’s local storage.
          </p>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  PenTool,
  Code2,
  Languages,
  FileText,
  Compass,
  ArrowRight,
  Copy,
  Check,
  Download,
  ArrowLeftRight,
  Loader2,
  ArrowLeft,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  LANGUAGE_LABELS,
  runDemoAssistant,
  runDemoCoding,
  runDemoSummarizer,
  runDemoTranslator,
  runDemoWriter,
} from '../services/aiService';
import {
  AssistantFocus,
  CodingStack,
  SummaryLength,
  SupportedLanguage,
  ToolSlug,
  WriterMode,
  WriterTone,
} from '../types/islom';
import { MarkdownRenderer } from '../components/MarkdownRenderer';

const TOOLS_CATALOG: Array<{
  slug: ToolSlug;
  title: string;
  subtitle: string;
  capabilities: string[];
  icon: React.FC<{ className?: string }>;
}> = [
  {
    slug: 'writer',
    title: 'AI Writer',
    subtitle: 'Draft structured articles, product descriptions, executive emails, and creative concepts.',
    capabilities: ['Articles', 'Descriptions', 'Emails', 'Idea Matrices'],
    icon: PenTool,
  },
  {
    slug: 'coding',
    title: 'AI Coding',
    subtitle: 'Generate clean HTML, CSS, JavaScript, and React snippets or beautify raw code.',
    capabilities: ['HTML5', 'Modern CSS', 'JavaScript', 'React & Formatter'],
    icon: Code2,
  },
  {
    slug: 'translator',
    title: 'AI Translator',
    subtitle: 'Simulate multilingual translations across Uzbek, English, Russian, and Turkish.',
    capabilities: ['Uzbek', 'English', 'Russian', 'Turkish'],
    icon: Languages,
  },
  {
    slug: 'summarizer',
    title: 'AI Summarizer',
    subtitle: 'Extract executive summaries and prioritized key takeaways from long passages.',
    capabilities: ['Brief', 'Balanced', 'Detailed', 'Key Points'],
    icon: FileText,
  },
  {
    slug: 'assistant',
    title: 'AI Assistant',
    subtitle: 'Structure daily deep-work blocks, study sessions, and phased project roadmaps.',
    capabilities: ['Productivity', 'Study Plans', 'Project Planning'],
    icon: Compass,
  },
];

/* -------------------------------------------------------------------------- */
/* Individual Tool Workspaces                                                  */
/* -------------------------------------------------------------------------- */

const WriterWorkspace: React.FC = () => {
  const { recordToolUsage, showToast } = useApp();
  const [mode, setMode] = useState<WriterMode>('article');
  const [tone, setTone] = useState<WriterTone>('professional');
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      showToast('Topic required', 'Enter a topic or prompt for the AI Writer.', 'error');
      return;
    }
    setLoading(true);
    try {
      const result = await runDemoWriter({ mode, tone, topic });
      setOutput(result);
      recordToolUsage('writer', 'AI Writer', `${mode} · ${topic.slice(0, 32)}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    showToast('Draft copied', 'Generated text copied to clipboard.', 'success');
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    if (!output) return;
    const blob = new Blob([output], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `islomai-writer-${mode}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleGenerate}
        className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-5"
      >
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
            Format
          </label>
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900">
            {(
              [
                ['article', 'Article'],
                ['description', 'Description'],
                ['email', 'Email'],
                ['ideas', 'Ideas'],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setMode(value)}
                className={`px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  mode === value
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
            Tone
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900">
            {(['professional', 'visionary', 'concise', 'persuasive'] as WriterTone[]).map(
              (t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTone(t)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-lg capitalize transition-colors whitespace-nowrap ${
                    tone === t
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {t}
                </button>
              )
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="writer-topic"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2"
          >
            Topic or Brief
          </label>
          <textarea
            id="writer-topic"
            rows={4}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g., Designing calm AI workspaces for engineering teams..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 px-3.5 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 transition-colors"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Simulating Draft...</span>
            </>
          ) : (
            <span>Generate Demo Draft</span>
          )}
        </button>
      </form>

      <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 min-h-[380px] flex flex-col">
        <div className="flex items-center justify-between gap-4 pb-4 mb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-slate-900 dark:text-white">Writer Output</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span className="text-blue-600 dark:text-blue-400">Simulated Demo Content</span>
          </div>

          {output && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export .md</span>
              </button>
            </div>
          )}
        </div>

        {loading ? (
          <div className="space-y-3 py-4">
            <div className="h-5 w-2/3 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
            <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
            <div className="h-4 w-5/6 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
          </div>
        ) : output ? (
          <MarkdownRenderer content={output} />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-12 text-slate-400 dark:text-slate-500">
            <PenTool className="w-8 h-8 mb-3 opacity-50" />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              Ready to compose
            </p>
            <p className="mt-1 text-xs max-w-xs">
              Select a format, pick a tone, and enter a topic on the left to generate a simulated draft.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

const CodingWorkspace: React.FC = () => {
  const { recordToolUsage, showToast } = useApp();
  const [stack, setStack] = useState<CodingStack>('react');
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState('');

  const handleRun = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() && stack !== 'format') {
      showToast('Input required', 'Describe what you want to build or paste code to format.', 'error');
      return;
    }
    setLoading(true);
    try {
      const result = await runDemoCoding({ stack, prompt });
      setOutput(result);
      recordToolUsage('coding', 'AI Coding', `${stack.toUpperCase()} helper`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleRun}
        className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-5"
      >
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
            Language / Mode
          </label>
          <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900">
            {(
              [
                ['html', 'HTML'],
                ['css', 'CSS'],
                ['javascript', 'JavaScript'],
                ['react', 'React'],
                ['format', 'Format Code'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setStack(val)}
                className={`flex-1 px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  stack === val
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="coding-input"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2"
          >
            {stack === 'format' ? 'Paste minified or unformatted code' : 'Describe component or utility'}
          </label>
          <textarea
            id="coding-input"
            rows={6}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={
              stack === 'format'
                ? 'function demo(x){if(x>0){return x*2;}return 0;}'
                : 'e.g., Responsive metric card component with tabular numbers...'
            }
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 px-3.5 py-3 text-xs font-mono text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 transition-colors"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Processing...</span>
            </>
          ) : (
            <span>{stack === 'format' ? 'Format Code Now' : 'Generate Code Pattern'}</span>
          )}
        </button>
      </form>

      <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 min-h-[380px] flex flex-col">
        <div className="pb-4 mb-4 border-b border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-slate-900 dark:text-white">Code Output</span>
          <span className="mx-2" aria-hidden="true">·</span>
          <span className="text-blue-600 dark:text-blue-400">
            {stack === 'format' ? 'Client-Side Formatter' : 'Simulated Reference Snippet'}
          </span>
        </div>

        {loading ? (
          <div className="space-y-3 py-4">
            <div className="h-5 w-1/2 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
            <div className="h-32 w-full rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
          </div>
        ) : output ? (
          <MarkdownRenderer content={output} />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-12 text-slate-400 dark:text-slate-500">
            <Code2 className="w-8 h-8 mb-3 opacity-50" />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              Developer workbench ready
            </p>
            <p className="mt-1 text-xs max-w-xs">
              Generate clean HTML, CSS, JavaScript, or React patterns, or paste raw code into Format Code.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

const TRANSLATOR_SAMPLES = [
  'Hello, how can I help you today?',
  'Your Intelligence. Your Future.',
  'Artificial intelligence accelerates modern software engineering.',
];

const TranslatorWorkspace: React.FC = () => {
  const { recordToolUsage, showToast, preferences } = useApp();
  const [sourceLang, setSourceLang] = useState<SupportedLanguage>(preferences.defaultLanguage || 'en');
  const [targetLang, setTargetLang] = useState<SupportedLanguage>(
    preferences.defaultLanguage === 'uz' ? 'en' : 'uz'
  );
  const [text, setText] = useState(TRANSLATOR_SAMPLES[0]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ translatedText: string; notes: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSwap = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    if (result?.translatedText) {
      setText(result.translatedText);
      setResult(null);
    }
  };

  const handleTranslate = async () => {
    if (!text.trim()) {
      showToast('Text required', 'Enter text to translate.', 'error');
      return;
    }
    setLoading(true);
    try {
      const res = await runDemoTranslator({ sourceLang, targetLang, text });
      setResult(res);
      recordToolUsage(
        'translator',
        'AI Translator',
        `${LANGUAGE_LABELS[sourceLang]} → ${LANGUAGE_LABELS[targetLang]}`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!result?.translatedText) return;
    await navigator.clipboard.writeText(result.translatedText);
    setCopied(true);
    showToast('Translation copied', 'Copied to clipboard.', 'success');
    setTimeout(() => setCopied(false), 1800);
  };

  const langs: SupportedLanguage[] = ['uz', 'en', 'ru', 'tr'];

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-5">
      {/* Language Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900">
          {langs.map((l) => (
            <button
              key={`src-${l}`}
              type="button"
              onClick={() => setSourceLang(l)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                sourceLang === l
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {LANGUAGE_LABELS[l]}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleSwap}
          aria-label="Swap source and target languages"
          className="self-center p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <ArrowLeftRight className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900">
          {langs.map((l) => (
            <button
              key={`tgt-${l}`}
              type="button"
              onClick={() => setTargetLang(l)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                targetLang === l
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {LANGUAGE_LABELS[l]}
            </button>
          ))}
        </div>
      </div>

      {/* Quick sample triggers */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-500 dark:text-slate-400">Sample phrases:</span>
        {TRANSLATOR_SAMPLES.map((sample) => (
          <button
            key={sample}
            type="button"
            onClick={() => setText(sample)}
            className="text-xs text-blue-600 dark:text-blue-400 hover:underline text-left"
          >
            “{sample.slice(0, 32)}...”
          </button>
        ))}
      </div>

      {/* Dual Panes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col">
          <label
            htmlFor="translator-source"
            className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2"
          >
            Source ({LANGUAGE_LABELS[sourceLang]})
          </label>
          <textarea
            id="translator-source"
            rows={6}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter text to translate..."
            className="w-full flex-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
        </div>

        <div className="flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Output ({LANGUAGE_LABELS[targetLang]})
            </span>
            {result?.translatedText && (
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            )}
          </div>
          <div className="flex-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 p-4 min-h-[152px] flex flex-col justify-between">
            {loading ? (
              <div className="space-y-2.5">
                <div className="h-4 w-3/4 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
                <div className="h-4 w-1/2 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
              </div>
            ) : result ? (
              <>
                <p className="text-sm text-slate-900 dark:text-white leading-relaxed">
                  {result.translatedText}
                </p>
                <p className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  {result.notes}
                </p>
              </>
            ) : (
              <p className="text-sm text-slate-400 dark:text-slate-500">
                Click Translate to preview simulated output.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleTranslate}
          disabled={loading}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 transition-colors"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Translating...</span>
            </>
          ) : (
            <span>Translate Demo Text</span>
          )}
        </button>
      </div>
    </div>
  );
};

const SAMPLE_ARTICLE = `Modern frontend engineering emphasizes predictable state management, accessible markup, and fast user feedback. When building interactive workspaces, separating pure business logic from presentational components allows teams to swap simulated demo engines with secure backend API proxies without rewriting UI layouts. Furthermore, persisting user preferences such as theme mode, recent tools, and conversation history in browser storage ensures immediate responsiveness across sessions while respecting user privacy.`;

const SummarizerWorkspace: React.FC = () => {
  const { recordToolUsage, showToast } = useApp();
  const [text, setText] = useState(SAMPLE_ARTICLE);
  const [length, setLength] = useState<SummaryLength>('balanced');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    summary: string;
    keyPoints: string[];
    originalWords: number;
    summaryWords: number;
  } | null>(null);

  const handleSummarize = async () => {
    if (!text.trim()) {
      showToast('Source text empty', 'Paste text to summarize.', 'error');
      return;
    }
    setLoading(true);
    try {
      const res = await runDemoSummarizer({ text, length });
      setResult(res);
      recordToolUsage('summarizer', 'AI Summarizer', `${res.originalWords} → ${res.summaryWords} words`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="summarizer-input"
            className="text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Source Text
          </label>
          <button
            type="button"
            onClick={() => setText(SAMPLE_ARTICLE)}
            className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
          >
            Load sample text
          </button>
        </div>

        <textarea
          id="summarizer-input"
          rows={8}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste an article, meeting transcript, or technical brief..."
          className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900">
            {(['brief', 'balanced', 'detailed'] as SummaryLength[]).map((len) => (
              <button
                key={len}
                type="button"
                onClick={() => setLength(len)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg capitalize transition-colors ${
                  length === len
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {len}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleSummarize}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 transition-colors"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
            <span>Summarize Text</span>
          </button>
        </div>
      </div>

      <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 min-h-[360px] flex flex-col">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-slate-900 dark:text-white">Extracted Insights</span>
          {result && (
            <span className="tabular-nums">
              {result.originalWords} words → {result.summaryWords} words
            </span>
          )}
        </div>

        {loading ? (
          <div className="space-y-3 py-4">
            <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
            <div className="h-4 w-5/6 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
          </div>
        ) : result ? (
          <div className="space-y-5">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-2">
                Executive Summary
              </h3>
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {result.summary}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Key Points Extracted
              </h3>
              <ul className="space-y-2 pl-4 list-disc marker:text-blue-500 text-sm text-slate-700 dark:text-slate-300">
                {result.keyPoints.map((pt, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {pt}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-12 text-slate-400 dark:text-slate-500">
            <FileText className="w-8 h-8 mb-3 opacity-50" />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              No summary extracted yet
            </p>
            <p className="mt-1 text-xs max-w-xs">
              Click Summarize Text to run client-side sentence ranking and key-point extraction.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

const AssistantWorkspace: React.FC = () => {
  const { recordToolUsage, showToast } = useApp();
  const [focus, setFocus] = useState<AssistantFocus>('productivity');
  const [goal, setGoal] = useState('');
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState('');

  const handlePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goal.trim()) {
      showToast('Goal required', 'Enter a goal, subject, or project name.', 'error');
      return;
    }
    setLoading(true);
    try {
      const res = await runDemoAssistant({ focus, goal });
      setOutput(res);
      recordToolUsage('assistant', 'AI Assistant', `${focus} · ${goal.slice(0, 32)}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handlePlan}
        className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-5"
      >
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
            Assistance Mode
          </label>
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900">
            {(
              [
                ['productivity', 'Daily Focus'],
                ['study', 'Study Plan'],
                ['planning', 'Project Plan'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setFocus(val)}
                className={`px-2.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  focus === val
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="assistant-goal"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2"
          >
            Your Goal or Focus Area
          </label>
          <textarea
            id="assistant-goal"
            rows={4}
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            placeholder="e.g., Master TypeScript generics or launch a SaaS portfolio site..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 px-3.5 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 transition-colors"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          <span>Build Structured Plan</span>
        </button>
      </form>

      <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 min-h-[360px] flex flex-col">
        <div className="pb-4 mb-4 border-b border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-slate-900 dark:text-white">Assistant Plan</span>
          <span className="mx-2" aria-hidden="true">·</span>
          <span className="text-blue-600 dark:text-blue-400">Simulated Workflow Output</span>
        </div>

        {loading ? (
          <div className="space-y-3 py-4">
            <div className="h-5 w-2/3 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
            <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
          </div>
        ) : output ? (
          <MarkdownRenderer content={output} />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-12 text-slate-400 dark:text-slate-500">
            <Compass className="w-8 h-8 mb-3 opacity-50" />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              Planning canvas ready
            </p>
            <p className="mt-1 text-xs max-w-xs">
              Enter your objective on the left to generate a daily schedule, study guide, or project roadmap.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Main Tools Hub & Router Page                                               */
/* -------------------------------------------------------------------------- */

export const ToolsPage: React.FC = () => {
  const { toolSlug } = useParams<{ toolSlug?: ToolSlug }>();
  const navigate = useNavigate();
  const { recentTools } = useApp();

  const activeTool = TOOLS_CATALOG.find((t) => t.slug === toolSlug);

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-8 py-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {activeTool ? (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => navigate('/tools')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>All AI Tools</span>
                </button>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                  {activeTool.title}
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400">{activeTool.subtitle}</p>
              </div>

              {/* Quick Tool Switcher */}
              <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 overflow-x-auto">
                {TOOLS_CATALOG.map((tool) => (
                  <button
                    key={tool.slug}
                    type="button"
                    onClick={() => navigate(`/tools/${tool.slug}`)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      tool.slug === activeTool.slug
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {tool.title.replace('AI ', '')}
                  </button>
                ))}
              </div>
            </div>

            {activeTool.slug === 'writer' && <WriterWorkspace />}
            {activeTool.slug === 'coding' && <CodingWorkspace />}
            {activeTool.slug === 'translator' && <TranslatorWorkspace />}
            {activeTool.slug === 'summarizer' && <SummarizerWorkspace />}
            {activeTool.slug === 'assistant' && <AssistantWorkspace />}
          </>
        ) : (
          <>
            <div className="space-y-2">
              <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                AI Tools Suite
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl">
                Focused client-side workspaces for writing, code formatting, four-language translation,
                summarization, and structured planning.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {TOOLS_CATALOG.map((tool, index) => {
                const Icon = tool.icon;
                return (
                  <motion.button
                    key={tool.slug}
                    type="button"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: index * 0.04 }}
                    onClick={() => navigate(`/tools/${tool.slug}`)}
                    className="group text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 hover:border-blue-500/60 dark:hover:border-blue-500/60 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-blue-600/10 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                        {tool.title}
                      </h2>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {tool.subtitle}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/70 flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {tool.capabilities.join(' · ')}
                      </span>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all shrink-0" />
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {recentTools.length > 0 && (
              <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800/80 space-y-3">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Recently Used Tools
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {recentTools.map((entry) => (
                    <button
                      key={`${entry.slug}-${entry.usedAt}`}
                      type="button"
                      onClick={() => navigate(`/tools/${entry.slug}`)}
                      className="text-left px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] hover:border-blue-500/50 transition-colors"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {entry.title}
                        </span>
                        <span className="text-slate-400 tabular-nums">
                          {new Date(entry.usedAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">
                        {entry.summary}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

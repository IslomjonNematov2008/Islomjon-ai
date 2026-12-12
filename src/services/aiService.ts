import {
  AIClientAdapter,
  AssistantFocus,
  ChatMessage,
  CodingStack,
  ImageAspectRatio,
  ImageStyle,
  SummaryLength,
  SupportedLanguage,
  WriterMode,
  WriterTone,
} from '../types/islom';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function deriveConversationTitle(prompt: string): string {
  const cleaned = prompt.replace(/\s+/g, ' ').trim();
  if (!cleaned) return 'New Conversation';
  if (cleaned.length <= 44) return cleaned;
  return `${cleaned.slice(0, 41)}...`;
}

/**
 * Local Demo Response Engine
 * All responses are simulated client-side for demonstration without any backend or external API key.
 */
export class LocalDemoAIAdapter implements AIClientAdapter {
  readonly mode = 'local-demo' as const;

  async generateChatReply({
    prompt,
    variantIndex = 0,
  }: {
    prompt: string;
    history: ChatMessage[];
    variantIndex?: number;
  }): Promise<{ content: string; isSimulated: boolean }> {
    await delay(320);

    const q = prompt.toLowerCase();

    if (
      q.includes('react') ||
      q.includes('component') ||
      q.includes('typescript') ||
      q.includes('code') ||
      q.includes('tailwind') ||
      q.includes('javascript')
    ) {
      const variants = [
        `### Simulated Architecture Recommendation

Here is a clean, production-ready React pattern tailored to your request. Notice how state updates remain predictable and side effects are cleanly isolated:

\`\`\`tsx
import { useState, useCallback } from 'react';

interface ActionPanelProps {
  title: string;
  onConfirm: (value: string) => void;
}

export function ActionPanel({ title, onConfirm }: ActionPanelProps) {
  const [input, setInput] = useState('');

  const handleSubmit = useCallback(
    (event: React.FormEvent) => {
      event.preventDefault();
      if (!input.trim()) return;
      onConfirm(input.trim());
      setInput('');
    },
    [input, onConfirm]
  );

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-3 p-4 rounded-xl border border-slate-800 bg-slate-950">
      <label className="sr-only" htmlFor="action-input">{title}</label>
      <input
        id="action-input"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={title}
        className="flex-1 bg-transparent text-sm text-white focus:outline-none"
      />
      <button
        type="submit"
        className="px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-500 transition-colors"
      >
        Execute
      </button>
    </form>
  );
}
\`\`\`

**Key engineering principles applied:**
- **Zero unguarded side effects**: Validation happens before invoking \`onConfirm\`.
- **Accessible labeling**: Screen-reader label linked explicitly via \`htmlFor\`.
- **Compositor-friendly styling**: Clean border elevation without heavy drop-shadow clutter.`,

        `### Alternative Simulated Code Implementation

If you prefer a custom hook approach that decouples business logic from presentation, structure it like this:

\`\`\`ts
import { useState } from 'react';

export function useAsyncTask<T>(task: () => Promise<T>) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<T | null>(null);

  const run = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await task();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected failure');
    } finally {
      setLoading(false);
    }
  };

  return { loading, error, data, run };
}
\`\`\`

This keeps your JSX declarative while handling loading, empty, and error states cleanly.`,
      ];

      return {
        content: variants[variantIndex % variants.length],
        isSimulated: true,
      };
    }

    if (
      q.includes('uzbek') ||
      q.includes('tarjima') ||
      q.includes('translate') ||
      q.includes('salom') ||
      q.includes('russian') ||
      q.includes('turkish')
    ) {
      const variants = [
        `### Simulated Multilingual Assistant

Here is a structured multilingual breakdown for your query across **Uzbek**, **English**, **Russian**, and **Turkish**:

| Language | Expression | Context |
| :--- | :--- | :--- |
| **Uzbek** | Assalomu alaykum! Bugun sizga qanday yordam bera olaman? | Polite & professional greeting |
| **English** | Hello! How can I assist you with your workflow today? | Standard executive greeting |
| **Russian** | Здравствуйте! Чем я могу помочь вам сегодня? | Formal business phrasing |
| **Turkish** | Merhaba! Bugün size nasıl yardımcı olabilirim? | Polite & welcoming tone |

> Tip: For full paragraph translations between **Uzbek, English, Russian, and Turkish**, open the dedicated **AI Translator** workspace in the left sidebar.`,

        `### Simulated Translation Note (Variant 2)

When localizing product interfaces for **Uzbek (Lotin)** and **Turkish**, keep button labels concise—verbs in Uzbek often place the action at the end (*"Saqlash"*, *"Yuborish"*, *"Bekor qilish"*).

- **Save changes** → *O'zgarishlarni saqlash*
- **Start new conversation** → *Yangi suhbatni boshlash*
- **Download result** → *Natijani yuklab olish*`,
      ];

      return {
        content: variants[variantIndex % variants.length],
        isSimulated: true,
      };
    }

    if (
      q.includes('plan') ||
      q.includes('roadmap') ||
      q.includes('strategy') ||
      q.includes('project') ||
      q.includes('productivity') ||
      q.includes('architecture')
    ) {
      const variants = [
        `### Simulated Strategic Execution Blueprint

To move from concept to a reliable release without over-engineering, divide the cycle into three focused horizons:

1. **Foundation & Scope Lock (Days 1–3)**
   - Define the core user journey and eliminate secondary features that dilute focus.
   - Establish clean TypeScript interfaces and reusable layout primitives.
2. **Core Interactive Build (Days 4–8)**
   - Implement primary workflows with real empty, loading, and error states.
   - Store session preferences cleanly in \`localStorage\` or a dedicated service adapter.
3. **Polish, Accessibility & Deployment (Days 9–10)**
   - Audit keyboard navigation, mobile responsiveness, and contrast ratios in both Dark and Light modes.
   - Run production bundle checks and deploy with SPA fallback routing configured.

Would you like me to break down any specific phase into daily tasks?`,

        `### Simulated Deep-Work Framework (Variant 2)

A disciplined daily cadence keeps complex engineering work sustainable:

- **Morning Block (90 min):** Deep architectural or coding work with notifications muted.
- **Midday Sync (30 min):** Code reviews, small bug fixes, and documentation updates.
- **Afternoon Sprint (90 min):** UI refinement, edge-case testing, and deployment checks.

> "Clarity precedes velocity. Write the interface contract before writing the implementation."`,
      ];

      return {
        content: variants[variantIndex % variants.length],
        isSimulated: true,
      };
    }

    if (q.includes('hello') || q.includes('hi ') || q === 'hi' || q.includes('hey') || q.includes('islom')) {
      return {
        content: `Welcome to **IslomAI** — *Your Intelligence. Your Future.*

I am running on a **local simulated demo engine** designed to showcase a complete, responsive AI assistant workspace without external servers or exposed credentials.

Here is what you can explore right away:
- **AI Chat**: Ask technical, writing, or strategic questions, inspect Markdown & syntax-highlighted code blocks, copy responses, or regenerate alternate replies.
- **AI Tools Suite**: Launch **AI Writer**, **AI Coding**, **AI Translator** (Uzbek, English, Russian, Turkish), **AI Summarizer**, and **AI Assistant**.
- **Image Studio Demo**: Preview a simulated visual generation gallery with aspect-ratio controls and downloadable demo concept renders.

Try asking me to *"Write a React hook"*, *"Create a launch roadmap"*, or *"Translate a greeting to Uzbek and Turkish"*.`,
        isSimulated: true,
      };
    }

    const fallbackVariants = [
      `### Simulated Analysis: "${deriveConversationTitle(prompt)}"

Thank you for your prompt. Based on local pattern analysis, here is a structured breakdown you can adapt immediately:

1. **Core Objective**
   Clarify the primary outcome around *"${deriveConversationTitle(prompt)}"* by identifying the audience, constraints, and measurable success criteria.

2. **Recommended Structure**
   - **Context**: Frame the problem in two concise sentences.
   - **Execution**: Prioritize the highest-leverage action first rather than spreading effort across parallel tracks.
   - **Verification**: Validate outputs against concrete edge cases before finalizing.

3. **Next Practical Step**
   If you want tailored output for **long-form writing**, **code formatting**, **4-language translation**, or **text summarization**, open the corresponding module in the **AI Tools** hub.

*Note: This response was generated locally by the IslomAI Demo Engine.*`,

      `### Alternative Simulated Perspective

Approaching **"${deriveConversationTitle(prompt)}"** from a systems-thinking perspective:

- **Inputs**: Gather only the essential parameters needed to start.
- **Transformation**: Keep each step modular so it can be tested or replaced independently.
- **Outputs**: Present results cleanly with clear hierarchy and actionable takeaways.

\`\`\`json
{
  "engine": "islomai-local-demo",
  "mode": "simulated",
  "status": "ready_for_api_adapter"
}
\`\`\`

You can swap this local demo engine with a secure backend proxy anytime via \`src/services/aiService.ts\`.`,
    ];

    return {
      content: fallbackVariants[variantIndex % fallbackVariants.length],
      isSimulated: true,
    };
  }
}

export const aiService = new LocalDemoAIAdapter();

/* ============================================================================
 * Dedicated AI Tools Demo Engines
 * ========================================================================== */

export async function runDemoWriter(params: {
  mode: WriterMode;
  tone: WriterTone;
  topic: string;
}): Promise<string> {
  await delay(420);
  const topic = params.topic.trim() || 'Modern AI Productivity Workflows';
  const toneLabel = params.tone.charAt(0).toUpperCase() + params.tone.slice(1);

  if (params.mode === 'article') {
    return `# ${topic}

*Simulated Draft · Tone: ${toneLabel}*

Modern teams no longer measure software by how many features sit inside a toolbar—they measure it by how quickly a user moves from intent to clarity. **${topic}** sits directly at the center of that shift.

## Why Clarity Matters Now

When interfaces eliminate noise and surface structured workflows, cognitive load drops dramatically. Whether drafting technical documentation, translating cross-border briefs, or planning quarterly sprints, structured assistance turns raw notes into cohesive deliverables.

## Three Pillars of Execution

1. **Intentional Architecture** — Every module serves a focused purpose with zero visual clutter.
2. **Consistent Feedback** — Fast interactions, predictable keyboard shortcuts, and persistent local state keep momentum unbroken.
3. **Human-Centered Control** — Assistants accelerate exploration, while the creator retains full editorial authority.

> Prepared locally by the **IslomAI Demo Writer**. Review and customize details before publication.`;
  }

  if (params.mode === 'description') {
    return `## Product Description: ${topic}

*Simulated Copy · Tone: ${toneLabel}*

Meet **${topic}**—crafted for professionals who demand precision, speed, and unmistakable polish. Engineered with clean proportions and thoughtful ergonomics, it streamlines your daily workflow from the very first interaction.

**Highlights**
- **Built for Focus**: Distraction-free experience engineered around real daily tasks.
- **Refined Craftsmanship**: Balanced materials, crisp typography, and responsive performance.
- **Effortless Integration**: Ready out of the box with zero complex configuration.

*Simulated demo copy generated by IslomAI.*`;
  }

  if (params.mode === 'email') {
    return `**Subject:** Next Steps & Proposal — ${topic}

*Simulated Email Draft · Tone: ${toneLabel}*

Hello Team,

I hope your week is off to a focused start. Following up on our recent alignment regarding **${topic}**, I have outlined the core deliverables and timeline below so we can move forward smoothly.

**Proposed Priorities**
1. Finalize the core scope and technical interface requirements by Thursday.
2. Review interactive prototypes and gather stakeholder feedback.
3. Lock release milestones and prepare deployment verification.

Please let me know if Tuesday or Wednesday works best for a brief 20-minute review session.

Best regards,
**IslomAI Workspace User**`;
  }

  return `## Concept & Idea Matrix: ${topic}

*Simulated Brainstorm · Tone: ${toneLabel}*

1. **Interactive Guided Walkthrough** — Turn "${topic}" into a 3-step interactive onboarding flow that delivers value in under 60 seconds.
2. **Template Library & Presets** — Curate 5 high-impact starting templates so newcomers never face a blank page.
3. **Cross-Language Edition** — Launch localized editions in Uzbek, English, Russian, and Turkish to unlock regional adoption.
4. **Weekly Digest Companion** — Summarize key milestones and export clean Markdown briefs every Friday.
5. **Keyboard-First Power Mode** — Add command-palette navigation for creators who live on the keyboard.`;
}

function formatCodeSnippet(raw: string): string {
  const lines = raw
    .replace(/\r\n/g, '\n')
    .replace(/;\s*(?=\S)/g, ';\n')
    .replace(/\{\s*(?=\S)/g, '{\n')
    .replace(/\s*\}/g, '\n}')
    .split('\n')
    .map((l) => l.trim())
    .filter((l, idx, arr) => l.length > 0 || (idx > 0 && arr[idx - 1].length > 0));

  let indent = 0;
  const formatted: string[] = [];

  for (const line of lines) {
    if (line.startsWith('}') || line.startsWith('</') || line.startsWith(')')) {
      indent = Math.max(0, indent - 1);
    }
    formatted.push(`${'  '.repeat(indent)}${line}`);
    if (
      (line.endsWith('{') || line.endsWith('(')) &&
      !line.startsWith('}') &&
      !line.includes('</')
    ) {
      indent += 1;
    }
  }

  return formatted.join('\n');
}

export async function runDemoCoding(params: {
  stack: CodingStack;
  prompt: string;
}): Promise<string> {
  await delay(380);
  const input = params.prompt.trim();

  if (params.stack === 'format') {
    const source =
      input ||
      `function greet(name){const msg="Welcome to IslomAI, "+name;return{msg,ready:true};}`;
    const pretty = formatCodeSnippet(source);
    return `### Formatted Output (Client-Side Beautifier)

\`\`\`javascript
${pretty}
\`\`\`

*Normalized indentation (2 spaces), line breaks around braces, and clean block alignment.*`;
  }

  if (params.stack === 'html') {
    return `### Semantic HTML5 Pattern

*Simulated Code Assistance for: "${input || 'Accessible Feature Card'}"*

\`\`\`html
<section aria-labelledby="feature-heading" class="feature-section">
  <header class="feature-header">
    <h2 id="feature-heading">${input || 'Precision Workspace'}</h2>
    <p>Structured, accessible markup built with semantic landmarks.</p>
  </header>

  <article class="feature-card">
    <h3>Fast Local Execution</h3>
    <p>Clean separation between structure, presentation, and interactive behavior.</p>
    <a href="#learn-more" class="feature-link">Explore documentation</a>
  </article>
</section>
\`\`\`

**Accessibility Check:** Uses \`aria-labelledby\`, semantic \`<section>\` / \`<article>\`, and proper heading hierarchy.`;
  }

  if (params.stack === 'css') {
    return `### Modern CSS Layout & Glass Surface

*Simulated CSS Assistance for: "${input || 'Glassmorphic Panel'}"*

\`\`\`css
.islom-surface {
  display: grid;
  gap: 1.25rem;
  padding: 1.5rem;
  border-radius: 1rem;
  background: rgba(15, 23, 42, 0.72);
  backdrop-filter: blur(14px);
  border: 1px solid rgba(148, 163, 184, 0.16);
  transition: transform 180ms cubic-bezier(0.16, 1, 0.3, 1),
              border-color 180ms ease;
}

.islom-surface:hover {
  transform: translateY(-2px);
  border-color: rgba(59, 130, 246, 0.45);
}
\`\`\`

**Performance Note:** Only animates \`transform\` and \`border-color\` to stay within smooth compositor budgets.`;
  }

  if (params.stack === 'javascript') {
    return `### Modern ES2023 Utility Pattern

*Simulated JavaScript Assistance for: "${input || 'Debounced Search Helper'}"*

\`\`\`javascript
export function createDebouncer(callback, waitMs = 250) {
  let timerId = null;

  return (...args) => {
    if (timerId !== null) {
      clearTimeout(timerId);
    }
    timerId = setTimeout(() => {
      timerId = null;
      callback(...args);
    }, waitMs);
  };
}

// Example usage
const onSearch = createDebouncer((query) => {
  console.log('Filtering results for:', query);
}, 200);
\`\`\`

**Why it works well:** Prevents redundant filter passes during rapid typing while keeping zero external dependencies.`;
  }

  return `### React + TypeScript Component Pattern

*Simulated React Assistance for: "${input || 'Reusable Metric Card'}"*

\`\`\`tsx
import React from 'react';

interface MetricTileProps {
  label: string;
  value: string | number;
  detail: string;
}

export const MetricTile: React.FC<MetricTileProps> = ({ label, value, detail }) => {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5">
      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-white">
        {value}
      </p>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{detail}</p>
    </div>
  );
};
\`\`\`

**Architecture Note:** Uses \`tabular-nums\` for crisp numeric alignment and complete light/dark surface pairing.`;
}

const PHRASE_DICTIONARY: Array<Record<SupportedLanguage, string>> = [
  {
    en: 'Hello, how can I help you today?',
    uz: 'Salom, bugun sizga qanday yordam bera olaman?',
    ru: 'Здравствуйте, чем я могу помочь вам сегодня?',
    tr: 'Merhaba, bugün size nasıl yardımcı olabilirim?',
  },
  {
    en: 'Your Intelligence. Your Future.',
    uz: 'Sizning Intellektingiz. Sizning Kelajagingiz.',
    ru: 'Ваш интеллект. Ваше будущее.',
    tr: 'Zekanız. Geleceğiniz.',
  },
  {
    en: 'Artificial intelligence accelerates modern software engineering.',
    uz: 'Sun’iy intellekt zamonaviy dasturiy injiniringni tezlashtiradi.',
    ru: 'Искусственный интеллект ускоряет современную разработку программного обеспечения.',
    tr: 'Yapay zeka modern yazılım mühendisliğini hızlandırır.',
  },
  {
    en: 'Please review the project roadmap before tomorrow morning.',
    uz: 'Iltimos, ertaga ertalabgacha loyiha yo‘l xaritasini ko‘rib chiqing.',
    ru: 'Пожалуйста, ознакомьтесь с дорожной картой проекта до завтрашнего утра.',
    tr: 'Lütfen yarın sabahtan önce proje yol haritasını inceleyin.',
  },
  {
    en: 'Thank you for your collaboration and attention to detail.',
    uz: 'Hamkorligingiz va tafsilotlarga bo‘lgan e’tiboringiz uchun rahmat.',
    ru: 'Благодарю вас за сотрудничество и внимание к деталям.',
    tr: 'İş birliğiniz ve detaylara gösterdiğiniz özen için teşekkür ederim.',
  },
];

const WORD_GLOSSARY: Record<string, Record<SupportedLanguage, string>> = {
  hello: { en: 'hello', uz: 'salom', ru: 'привет', tr: 'merhaba' },
  salom: { en: 'hello', uz: 'salom', ru: 'привет', tr: 'merhaba' },
  merhaba: { en: 'hello', uz: 'salom', ru: 'привет', tr: 'merhaba' },
  welcome: { en: 'welcome', uz: 'xush kelibsiz', ru: 'добро пожаловать', tr: 'hoş geldiniz' },
  future: { en: 'future', uz: 'kelajak', ru: 'будущее', tr: 'gelecek' },
  intelligence: { en: 'intelligence', uz: 'intellekt', ru: 'интеллект', tr: 'zeka' },
  technology: { en: 'technology', uz: 'texnologiya', ru: 'технология', tr: 'teknoloji' },
  project: { en: 'project', uz: 'loyiha', ru: 'проект', tr: 'proje' },
  design: { en: 'design', uz: 'dizayn', ru: 'дизайн', tr: 'tasarım' },
  thank: { en: 'thank', uz: 'rahmat', ru: 'спасибо', tr: 'teşekkürler' },
  thanks: { en: 'thanks', uz: 'rahmat', ru: 'спасибо', tr: 'teşekkürler' },
  rahmat: { en: 'thank you', uz: 'rahmat', ru: 'спасибо', tr: 'teşekkür ederim' },
  good: { en: 'good', uz: 'yaxshi', ru: 'хорошо', tr: 'iyi' },
  morning: { en: 'morning', uz: 'tong', ru: 'утро', tr: 'sabah' },
  today: { en: 'today', uz: 'bugun', ru: 'сегодня', tr: 'bugün' },
  tomorrow: { en: 'tomorrow', uz: 'ertaga', ru: 'завтра', tr: 'yarın' },
  work: { en: 'work', uz: 'ish', ru: 'работа', tr: 'iş' },
  code: { en: 'code', uz: 'kod', ru: 'код', tr: 'kod' },
  fast: { en: 'fast', uz: 'tez', ru: 'быстро', tr: 'hızlı' },
  clean: { en: 'clean', uz: 'toza', ru: 'чистый', tr: 'temiz' },
  assistant: { en: 'assistant', uz: 'yordamchi', ru: 'ассистент', tr: 'asistan' },
  system: { en: 'system', uz: 'tizim', ru: 'система', tr: 'sistem' },
};

export const LANGUAGE_LABELS: Record<SupportedLanguage, string> = {
  uz: 'Uzbek',
  en: 'English',
  ru: 'Russian',
  tr: 'Turkish',
};

export async function runDemoTranslator(params: {
  sourceLang: SupportedLanguage;
  targetLang: SupportedLanguage;
  text: string;
}): Promise<{ translatedText: string; notes: string }> {
  await delay(320);
  const input = params.text.trim();
  if (!input) {
    return {
      translatedText: '',
      notes: 'Enter text on the left to preview simulated translation.',
    };
  }

  if (params.sourceLang === params.targetLang) {
    return {
      translatedText: input,
      notes: 'Source and target languages are identical.',
    };
  }

  // Exact or close dictionary phrase match
  const normalized = input.toLowerCase().replace(/[.!?]+$/g, '').trim();
  const matchedPhrase = PHRASE_DICTIONARY.find((entry) =>
    Object.values(entry).some(
      (v) => v.toLowerCase().replace(/[.!?]+$/g, '').trim() === normalized
    )
  );

  if (matchedPhrase) {
    return {
      translatedText: matchedPhrase[params.targetLang],
      notes: `Simulated ${LANGUAGE_LABELS[params.sourceLang]} → ${LANGUAGE_LABELS[params.targetLang]} contextual translation.`,
    };
  }

  // Token-level glossary replacement for partial recognition + clear demo framing
  let tokenMatches = 0;
  const tokens = input.split(/(\s+)/).map((part) => {
    const clean = part.toLowerCase().replace(/[^a-zа-яёўқғҳçğıöşü']/gi, '');
    if (clean && WORD_GLOSSARY[clean]) {
      tokenMatches += 1;
      const replacement = WORD_GLOSSARY[clean][params.targetLang];
      // Preserve leading capitalization
      if (part[0] && part[0] === part[0].toUpperCase()) {
        return replacement.charAt(0).toUpperCase() + replacement.slice(1);
      }
      return replacement;
    }
    return part;
  });

  if (tokenMatches >= 2) {
    return {
      translatedText: tokens.join(''),
      notes: `Simulated Demo Translation (${LANGUAGE_LABELS[params.sourceLang]} → ${LANGUAGE_LABELS[params.targetLang]}). Connect a neural translation backend for full idiomatic fluency on arbitrary paragraphs.`,
    };
  }

  const demoPrefix: Record<SupportedLanguage, string> = {
    uz: '[O‘zbekcha demo tarjima]',
    en: '[English demo translation]',
    ru: '[Демо-перевод на русский]',
    tr: '[Türkçe demo çeviri]',
  };

  return {
    translatedText: `${demoPrefix[params.targetLang]} ${tokens.join('')}`,
    notes: `Simulated local output (${LANGUAGE_LABELS[params.sourceLang]} → ${LANGUAGE_LABELS[params.targetLang]}). Try one of the curated multilingual sample phrases above for full native phrasing.`,
  };
}

export async function runDemoSummarizer(params: {
  text: string;
  length: SummaryLength;
}): Promise<{
  summary: string;
  keyPoints: string[];
  originalWords: number;
  summaryWords: number;
}> {
  await delay(360);
  const raw = params.text.trim();
  const originalWords = countWords(raw);

  // Real client-side extractive summarization by sentence importance
  const sentences = raw
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 15);

  const targetCount = params.length === 'brief' ? 2 : params.length === 'balanced' ? 3 : 5;

  if (sentences.length === 0) {
    const fallback = raw || 'No source text provided.';
    return {
      summary: fallback,
      keyPoints: [fallback],
      originalWords,
      summaryWords: countWords(fallback),
    };
  }

  // Score sentences by term frequency & position
  const wordFreq = new Map<string, number>();
  raw
    .toLowerCase()
    .split(/[^a-z0-9а-яёўқғҳ]+/i)
    .filter((w) => w.length > 3)
    .forEach((w) => wordFreq.set(w, (wordFreq.get(w) ?? 0) + 1));

  const scored = sentences.map((sentence, idx) => {
    const words = sentence.toLowerCase().split(/[^a-z0-9а-яёўқғҳ]+/i);
    const freqScore = words.reduce((acc, w) => acc + (wordFreq.get(w) ?? 0), 0);
    const positionBoost = idx === 0 ? 4 : idx === sentences.length - 1 ? 2 : 0;
    return { sentence, idx, score: freqScore / Math.max(words.length, 1) + positionBoost };
  });

  const topSentences = [...scored]
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.min(targetCount, scored.length))
    .sort((a, b) => a.idx - b.idx)
    .map((item) => item.sentence);

  const summary = topSentences.slice(0, Math.min(2, topSentences.length)).join(' ');
  const keyPoints = topSentences;

  return {
    summary,
    keyPoints,
    originalWords,
    summaryWords: countWords(summary),
  };
}

export async function runDemoAssistant(params: {
  focus: AssistantFocus;
  goal: string;
}): Promise<string> {
  await delay(380);
  const goal = params.goal.trim() || 'Ship a high-impact weekly milestone';

  if (params.focus === 'productivity') {
    return `### Daily Productivity Blueprint: ${goal}

*Simulated Assistant Schedule*

- **08:30 – 10:00 · Deep Focus Block**
  Tackle the hardest creative or technical task tied to *"${goal}"*. Keep messaging apps closed.
- **10:15 – 11:30 · Execution Sprint**
  Complete 2 concrete sub-deliverables and verify quality early.
- **13:30 – 15:00 · Collaboration & Reviews**
  Clear feedback loops, code/document reviews, and stakeholder alignment.
- **16:00 – 16:45 · Wrap-up & Tomorrow's Queue**
  Write down the top 3 priorities for tomorrow before shutting down.`;
  }

  if (params.focus === 'study') {
    return `### Structured Study Plan: ${goal}

*Simulated Study Assistance*

1. **Concept Mapping (25 min)** — Outline the core mental models and vocabulary behind *${goal}*.
2. **Active Recall Practice (35 min)** — Close references and write out explanations or small examples from memory.
3. **Applied Mini-Build (45 min)** — Build a compact real-world exercise to test edge cases.
4. **Spaced Review Checkpoints** — Revisit key notes after **24 hours**, **3 days**, and **7 days** for durable retention.`;
  }

  return `### Project Planning Breakdown: ${goal}

*Simulated Project Planner*

| Phase | Milestone | Deliverable |
| :--- | :--- | :--- |
| **Phase 1: Discovery** | Scope & Requirements | One-page brief and user flow map for *${goal}* |
| **Phase 2: Architecture** | System & UI Design | Component hierarchy, data contracts, and responsive views |
| **Phase 3: Implementation** | Core Build | Complete interactive workflow with error & empty states |
| **Phase 4: Launch** | QA & Deployment | Cross-browser check, performance audit, and production release |

**Risk Mitigation:** Keep scope locked during Phase 3 and defer non-essential enhancements to Phase 5.`;
}

/* ============================================================================
 * Image Studio Demo Canvas Generator (100% honest demo concept visualizer)
 * ========================================================================== */

const ASPECT_DIMENSIONS: Record<ImageAspectRatio, { width: number; height: number }> = {
  '16:9': { width: 1280, height: 720 },
  '4:3': { width: 1200, height: 900 },
  '1:1': { width: 1024, height: 1024 },
  '3:4': { width: 900, height: 1200 },
};

const STYLE_PALETTES: Record<ImageStyle, [string, string, string]> = {
  'Architectural Realism': ['#071124', '#1E3A8A', '#38BDF8'],
  'Studio Product': ['#090D16', '#1E293B', '#60A5FA'],
  'Editorial Film': ['#0B132B', '#3B2F63', '#A78BFA'],
  'Technical Isometric': ['#050B18', '#0F172A', '#2563EB'],
  'Minimalist Abstract': ['#0A0817', '#4C1D95', '#3B82F6'],
};

export function createDemoConceptRender(
  prompt: string,
  style: ImageStyle,
  aspectRatio: ImageAspectRatio
): string {
  const { width, height } = ASPECT_DIMENSIONS[aspectRatio];
  const [bgStart, bgMid, accent] = STYLE_PALETTES[style];

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (!ctx) return '';

  // Base deep gradient
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, bgStart);
  grad.addColorStop(0.55, bgMid);
  grad.addColorStop(1, '#050811');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle architectural grid
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  const step = 64;
  for (let x = step; x < width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = step; y < height; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Deterministic geometric focal composition seeded by prompt text
  let seed = 0;
  for (let i = 0; i < prompt.length; i++) {
    seed = (seed * 31 + prompt.charCodeAt(i)) % 9973;
  }

  const cx = width * (0.45 + ((seed % 20) - 10) / 100);
  const cy = height * 0.44;
  const radius = Math.min(width, height) * 0.24;

  const orb = ctx.createRadialGradient(cx, cy, radius * 0.1, cx, cy, radius * 1.45);
  orb.addColorStop(0, `${accent}AA`);
  orb.addColorStop(0.5, `${accent}33`);
  orb.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = orb;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.45, 0, Math.PI * 2);
  ctx.fill();

  // Concentric technical rings
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = `${accent}99`;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.68, 0, Math.PI * 2);
  ctx.stroke();

  // Diagonal architectural ray
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.moveTo(0, height * 0.78);
  ctx.lineTo(width, height * 0.22);
  ctx.stroke();

  // Bottom framing scrim
  const scrim = ctx.createLinearGradient(0, height * 0.58, 0, height);
  scrim.addColorStop(0, 'rgba(5, 8, 17, 0)');
  scrim.addColorStop(1, 'rgba(5, 8, 17, 0.88)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, height * 0.58, width, height * 0.42);

  // Typography metadata stamp
  const pad = Math.round(width * 0.055);
  ctx.fillStyle = '#93C5FD';
  ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`ISLOMAI DEMO STUDIO · ${style.toUpperCase()} · ${aspectRatio}`, pad, height - pad - 76);

  // Wrapped prompt title
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '600 32px "Outfit", system-ui, sans-serif';
  const words = prompt.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w;
    if (ctx.measureText(candidate).width > width - pad * 2) {
      if (current) lines.push(current);
      current = w;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);

  const visibleLines = lines.slice(0, 2);
  visibleLines.forEach((line, index) => {
    const text = index === 1 && lines.length > 2 ? `${line}...` : line;
    ctx.fillText(text, pad, height - pad - 34 + index * 38);
  });

  return canvas.toDataURL('image/png');
}

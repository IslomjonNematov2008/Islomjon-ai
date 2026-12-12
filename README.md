# IslomAI — Your Intelligence. Your Future.

A futuristic, frontend-only AI assistant workspace built with React, Vite, Tailwind CSS, React Router DOM, Motion (Framer Motion), and Lucide React.

> **Important:** All AI responses, tool generations, and Image Studio concept previews run locally in the browser using a simulated demo engine. No backend, database, or private API keys are used in frontend source code.

## Features

- **AI Chat Workspace**: Conversation history, live search, All/Favorites filter, typing animation with Stop button, Markdown & syntax-highlighted code blocks, copy response, regenerate demo variations, and Markdown export.
- **AI Tools Suite**:
  - **AI Writer**: Draft articles, product descriptions, emails, and idea matrices.
  - **AI Coding**: Generate HTML, CSS, JavaScript, React patterns, and format code client-side.
  - **AI Translator**: Simulated multilingual translation across Uzbek, English, Russian, and Turkish.
  - **AI Summarizer**: Client-side extractive sentence summarization and key-point extraction.
  - **AI Assistant**: Daily deep-work schedules, study plans, and project roadmaps.
- **Image Studio (Demo Interface)**: Prompt, style, and aspect-ratio controls with a clearly labeled demo concept renderer and downloadable gallery.
- **Persistence & UX**: Dark/Light mode toggle, keyboard shortcuts (`Ctrl/Cmd + K`, `Ctrl/Cmd + B`, `Ctrl/Cmd + Shift + L`, `Ctrl/Cmd + /`), toast notifications, JSON backup export, and `localStorage` persistence.

## Installation & Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start local development server
npm run dev

# 3. Build for production
npm run build
```

## Netlify Deployment

This repository includes `netlify.toml` and `public/_redirects` for single-page application (SPA) routing:

1. Push the repository to GitHub/GitLab/Bitbucket.
2. Connect the repository in Netlify.
3. Build command: `npm run build`
4. Publish directory: `dist`

## Future API Integration

To connect a real AI backend later without exposing keys in the browser, implement `AIClientAdapter` in `src/services/aiService.ts` pointing to a secure serverless proxy (such as Netlify Functions).

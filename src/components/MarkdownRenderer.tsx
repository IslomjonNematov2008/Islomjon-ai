import React, { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface CodeBlockProps {
  language: string;
  code: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ language, code }) => {
  const [copied, setCopied] = useState(false);
  const { showToast } = useApp();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      showToast('Code copied', `${language || 'Code'} snippet copied to clipboard.`, 'success');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast('Copy failed', 'Clipboard permission was denied.', 'error');
    }
  };

  return (
    <div className="my-4 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800 bg-slate-900/80">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
          <Terminal className="w-3.5 h-3.5 text-blue-400" />
          <span>{language || 'code'}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy code</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-[13px] leading-relaxed font-mono text-slate-100">
        <code>{code}</code>
      </pre>
    </div>
  );
};

function renderInlineFormatting(text: string): React.ReactNode[] {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={index}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-slate-100 dark:bg-slate-800 text-blue-700 dark:text-blue-300 font-mono text-[0.88em]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={index} className="font-semibold text-slate-900 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={index} className="italic text-slate-600 dark:text-slate-300">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
}

interface MarkdownRendererProps {
  content: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  // Split fenced code blocks first
  const segments = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-3 text-[15px] leading-relaxed text-slate-700 dark:text-slate-200">
      {segments.map((segment, segIdx) => {
        if (segment.startsWith('```') && segment.endsWith('```')) {
          const inner = segment.slice(3, -3);
          const firstNewline = inner.indexOf('\n');
          const language =
            firstNewline !== -1 ? inner.slice(0, firstNewline).trim() : 'text';
          const code =
            firstNewline !== -1 ? inner.slice(firstNewline + 1).trimEnd() : inner.trim();
          return <CodeBlock key={segIdx} language={language} code={code} />;
        }

        const blocks = segment.split(/\n{2,}/).filter((b) => b.trim().length > 0);
        return (
          <React.Fragment key={segIdx}>
            {blocks.map((block, bIdx) => {
              const trimmed = block.trim();
              const lines = trimmed.split('\n');

              // Markdown Table
              if (lines.length >= 2 && lines[0].includes('|') && lines[1].includes('---')) {
                const parseRow = (row: string) =>
                  row
                    .split('|')
                    .map((cell) => cell.trim())
                    .filter((_, idx, arr) => !(idx === 0 && arr[0] === '') && !(idx === arr.length - 1 && arr[arr.length - 1] === ''));

                const headers = parseRow(lines[0]);
                const bodyRows = lines.slice(2).map(parseRow);

                return (
                  <div
                    key={bIdx}
                    className="my-3 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800"
                  >
                    <table className="w-full text-left text-sm border-collapse">
                      <thead className="bg-slate-50 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800">
                        <tr>
                          {headers.map((header, hIdx) => (
                            <th
                              key={hIdx}
                              className="px-4 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200"
                            >
                              {renderInlineFormatting(header)}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 bg-white dark:bg-[#0B1120]">
                        {bodyRows.map((row, rIdx) => (
                          <tr
                            key={rIdx}
                            className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40 transition-colors"
                          >
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className="px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300"
                              >
                                {renderInlineFormatting(cell)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              }

              // Headings
              if (trimmed.startsWith('### ')) {
                return (
                  <h3
                    key={bIdx}
                    className="pt-1 text-base font-semibold text-slate-900 dark:text-white"
                  >
                    {renderInlineFormatting(trimmed.slice(4))}
                  </h3>
                );
              }
              if (trimmed.startsWith('## ')) {
                return (
                  <h2
                    key={bIdx}
                    className="pt-2 text-lg font-semibold text-slate-900 dark:text-white"
                  >
                    {renderInlineFormatting(trimmed.slice(3))}
                  </h2>
                );
              }
              if (trimmed.startsWith('# ')) {
                return (
                  <h1
                    key={bIdx}
                    className="pt-2 text-xl font-bold text-slate-900 dark:text-white"
                  >
                    {renderInlineFormatting(trimmed.slice(2))}
                  </h1>
                );
              }

              // Blockquote (clean hairline surface without thick border-l-4)
              if (lines.every((l) => l.trim().startsWith('>'))) {
                const quoteText = lines.map((l) => l.replace(/^>\s?/, '')).join(' ');
                return (
                  <blockquote
                    key={bIdx}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 px-4 py-3 text-sm text-slate-600 dark:text-slate-300"
                  >
                    {renderInlineFormatting(quoteText)}
                  </blockquote>
                );
              }

              // Ordered or Unordered Lists
              if (lines.every((l) => /^(\s*[-*]|\s*\d+\.)\s+/.test(l))) {
                const isOrdered = /^\s*\d+\./.test(lines[0]);
                const ListTag = isOrdered ? 'ol' : 'ul';
                return (
                  <ListTag
                    key={bIdx}
                    className={`space-y-1.5 pl-5 ${
                      isOrdered ? 'list-decimal' : 'list-disc'
                    } marker:text-blue-500`}
                  >
                    {lines.map((line, lIdx) => {
                      const clean = line.replace(/^(\s*[-*]|\s*\d+\.)\s+/, '');
                      return (
                        <li key={lIdx} className="leading-relaxed">
                          {renderInlineFormatting(clean)}
                        </li>
                      );
                    })}
                  </ListTag>
                );
              }

              // Standard paragraph (handling soft line breaks)
              return (
                <p key={bIdx} className="leading-relaxed">
                  {lines.map((line, lIdx) => (
                    <React.Fragment key={lIdx}>
                      {renderInlineFormatting(line)}
                      {lIdx < lines.length - 1 && <br />}
                    </React.Fragment>
                  ))}
                </p>
              );
            })}
          </React.Fragment>
        );
      })}
    </div>
  );
};

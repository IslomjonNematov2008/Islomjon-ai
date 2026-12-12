import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Image as ImageIcon,
  Download,
  Trash2,
  Maximize2,
  X,
  Info,
  Loader2,
  Copy,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { createDemoConceptRender } from '../services/aiService';
import { DemoImageItem, ImageAspectRatio, ImageStyle } from '../types/islom';

const STYLES: ImageStyle[] = [
  'Architectural Realism',
  'Studio Product',
  'Editorial Film',
  'Technical Isometric',
  'Minimalist Abstract',
];

const ASPECT_RATIOS: ImageAspectRatio[] = ['16:9', '4:3', '1:1', '3:4'];

const PROMPT_SUGGESTIONS = [
  'Minimalist glass research pavilion overlooking calm alpine water at dusk',
  'Brushed titanium studio audio headphones on matte dark slate',
  'Geometric turquoise ceramic courtyard archway in Samarkand morning light',
  'Orbital solar array satellite above atmospheric horizon',
];

export const ImageStudioPage: React.FC = () => {
  const { demoImages, addDemoImage, deleteDemoImage, showToast } = useApp();
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState<ImageStyle>('Architectural Realism');
  const [aspectRatio, setAspectRatio] = useState<ImageAspectRatio>('16:9');
  const [generating, setGenerating] = useState(false);
  const [previewItem, setPreviewItem] = useState<DemoImageItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = prompt.trim();
    if (!cleaned) {
      showToast('Prompt required', 'Describe a visual concept to preview.', 'error');
      return;
    }

    setGenerating(true);
    await new Promise((r) => setTimeout(r, 550));

    const dataUrl = createDemoConceptRender(cleaned, style, aspectRatio);
    const newItem: DemoImageItem = {
      id: `demo-img-${Date.now()}`,
      prompt: cleaned,
      style,
      aspectRatio,
      imageUrl: dataUrl,
      createdAt: new Date().toISOString(),
      isDemoPreview: true,
      isCuratedAsset: false,
    };

    addDemoImage(newItem);
    setGenerating(false);
    showToast(
      'Demo concept rendered',
      'Saved locally as a downloadable demo preview.',
      'success'
    );
  };

  const handleDownload = (item: DemoImageItem) => {
    const a = document.createElement('a');
    a.href = item.imageUrl;
    const safeName = item.prompt
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, 32);
    a.download = `islomai-demo-${safeName || 'concept'}.png`;
    a.click();
    showToast('Download started', 'Saved image preview to your device.', 'success');
  };

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-8 py-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Transparent Demo Notice */}
        <div className="rounded-2xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 p-4 sm:p-5 flex items-start gap-3.5">
          <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h1 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              AI Image Studio — Interactive Demo Interface
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              No external image-generation API is connected in this frontend-only build. Submitting a
              prompt renders a local downloadable <strong>Demo Concept Card</strong> in your chosen
              aspect ratio alongside curated studio examples.
            </p>
          </div>
        </div>

        {/* Controls Form */}
        <form
          onSubmit={handleGenerate}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-6 space-y-6"
        >
          <div className="space-y-2">
            <label
              htmlFor="image-prompt"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Visual Prompt
            </label>
            <textarea
              id="image-prompt"
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe lighting, subject, materials, and framing..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            />
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs text-slate-500 dark:text-slate-400">Suggestions:</span>
              {PROMPT_SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setPrompt(s)}
                  className="text-xs text-blue-600 dark:text-blue-400 hover:underline text-left"
                >
                  {s.slice(0, 36)}...
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-end">
            <div className="lg:col-span-6 space-y-2">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Style Preset
              </span>
              <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900">
                {STYLES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStyle(s)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                      style === s
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-3 space-y-2">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Aspect Ratio
              </span>
              <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900">
                {ASPECT_RATIOS.map((ar) => (
                  <button
                    key={ar}
                    type="button"
                    onClick={() => setAspectRatio(ar)}
                    className={`py-1.5 text-xs font-mono font-medium rounded-lg transition-colors ${
                      aspectRatio === ar
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {ar}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-3">
              <button
                type="submit"
                disabled={generating}
                className="w-full flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 disabled:opacity-50 transition-all whitespace-nowrap"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Rendering...</span>
                  </>
                ) : (
                  <span>Generate Demo Preview</span>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* Preview Gallery */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
              Preview Gallery
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {demoImages.length} {demoImages.length === 1 ? 'item' : 'items'}
            </span>
          </div>

          {demoImages.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 py-16 text-center">
              <ImageIcon className="w-9 h-9 mx-auto text-slate-400 mb-3" />
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                No demo previews in gallery
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Enter a prompt above to render your first downloadable demo concept.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {demoImages.map((item) => {
                const isBroken = failedImages[item.id];
                return (
                  <motion.article
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] overflow-hidden flex flex-col"
                  >
                    <div className="relative bg-slate-950 aspect-video overflow-hidden group">
                      {!isBroken && item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.prompt}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                          }
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-950 text-center">
                          <ImageIcon className="w-8 h-8 text-blue-400 mb-2" />
                          <p className="text-xs font-medium text-slate-200 line-clamp-2">
                            {item.prompt}
                          </p>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => setPreviewItem(item)}
                        aria-label="Inspect full preview"
                        className="absolute top-3 right-3 p-2 rounded-lg bg-slate-950/75 text-white hover:bg-slate-900 transition-colors backdrop-blur-sm"
                      >
                        <Maximize2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-medium text-blue-600 dark:text-blue-400">
                            {item.isCuratedAsset ? 'Curated Studio Sample' : 'Demo Concept Render'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{item.style}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{item.aspectRatio}</span>
                        </div>
                        <p className="mt-2 text-sm text-slate-800 dark:text-slate-200 leading-relaxed line-clamp-2">
                          {item.prompt}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800/80">
                        <button
                          type="button"
                          onClick={() => {
                            setPrompt(item.prompt);
                            setStyle(item.style);
                            setAspectRatio(item.aspectRatio);
                            showToast('Prompt loaded', 'Copied settings into the studio controls.', 'info');
                          }}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>Reuse prompt</span>
                        </button>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDownload(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => deleteDemoImage(item.id)}
                            aria-label="Delete preview"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {previewItem && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPreviewItem(null)}
              className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative z-10 max-w-4xl w-full rounded-2xl border border-slate-800 bg-[#0B1120] overflow-hidden shadow-2xl"
            >
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800">
                <span className="text-xs font-medium text-slate-300 truncate pr-4">
                  {previewItem.style} · {previewItem.aspectRatio}
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  aria-label="Close preview"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="bg-black flex items-center justify-center max-h-[72vh] overflow-hidden">
                <img
                  src={previewItem.imageUrl}
                  alt={previewItem.prompt}
                  referrerPolicy="no-referrer"
                  className="max-h-[72vh] w-auto object-contain"
                />
              </div>
              <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-800">
                <p className="text-xs text-slate-300">{previewItem.prompt}</p>
                <button
                  type="button"
                  onClick={() => handleDownload(previewItem)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Image</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

'use client';

import React, { useMemo, useState } from 'react';
import {
  Download,
  Moon,
  RotateCcw,
  Sun,
} from 'lucide-react';
import type {
  AppSettings,
  DocumentChunk,
  FaqItem,
  GeminiStatus,
} from '@/src/types';
import {
  matchDocumentChunks,
  matchFaqs,
  type TfidfIndex,
} from '@/src/utils/nlpEngine';

interface SettingsViewProps {
  settings: AppSettings;
  geminiStatus: GeminiStatus;
  faqIndex: TfidfIndex<FaqItem>;
  docIndex: TfidfIndex<DocumentChunk>;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onExportBackup: () => void;
  onResetDemoData: () => void;
}

export function SettingsView({
  settings,
  geminiStatus,
  faqIndex,
  docIndex,
  onUpdateSettings,
  onExportBackup,
  onResetDemoData,
}: SettingsViewProps) {
  const [probeQuery, setProbeQuery] = useState('What is the minimum attendance for exams?');

  const probeResult = useMemo(() => {
    const q = probeQuery.trim();
    if (!q) return null;
    const faqRes = matchFaqs(q, faqIndex, 3);
    const docRes = settings.useDocumentRag ? matchDocumentChunks(q, docIndex, 1) : [];
    const topFaqScore = faqRes.matches[0]?.score ?? 0;
    const topDocScore = docRes[0]?.score ?? 0;
    const bestScore = Math.max(topFaqScore, topDocScore);
    return {
      cleanedTokens: faqRes.preprocess.cleanedTokens,
      topFaq: faqRes.matches[0] ?? null,
      topDoc: docRes[0] ?? null,
      bestScore,
      passes: bestScore >= settings.similarityThreshold,
    };
  }, [probeQuery, faqIndex, docIndex, settings.useDocumentRag, settings.similarityThreshold]);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-semibold text-[#0B1633] dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Tune the TF-IDF cosine similarity threshold, language defaults, hybrid Gemini routing, and appearance.
        </p>
      </div>

      {/* Similarity Threshold + Live Tester */}
      <section className="rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-5 sm:p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#0B1633] dark:text-white">
              Cosine Similarity Threshold
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Queries scoring below this threshold return a graceful fallback message and suggest the top 3 closest FAQs. Default is 0.20.
            </p>
          </div>
          <span className="font-mono text-xl font-semibold text-[#2563EB] dark:text-[#93C5FD] tabular-nums shrink-0">
            {settings.similarityThreshold.toFixed(2)}
          </span>
        </div>

        <div>
          <label htmlFor="threshold-slider" className="sr-only">
            Similarity threshold slider
          </label>
          <input
            id="threshold-slider"
            type="range"
            min={0.05}
            max={0.6}
            step={0.01}
            value={settings.similarityThreshold}
            onChange={(e) =>
              onUpdateSettings({ similarityThreshold: parseFloat(e.target.value) })
            }
            className="w-full accent-[#2563EB] cursor-pointer"
          />
          <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1 tabular-nums">
            <span>0.05 (lenient)</span>
            <span>0.20 (default)</span>
            <span>0.40 (strict)</span>
            <span>0.60 (exact)</span>
          </div>
        </div>

        {/* Live Threshold Tester */}
        <div className="rounded-xl bg-[#F5F7FC] dark:bg-[#081229] border border-slate-200 dark:border-[#1E2E5C] p-4 space-y-3">
          <label
            htmlFor="threshold-probe-input"
            className="block text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Live Threshold Tester
          </label>
          <input
            id="threshold-probe-input"
            type="text"
            value={probeQuery}
            onChange={(e) => setProbeQuery(e.target.value)}
            placeholder="Type any question to test live TF-IDF score..."
            className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 dark:border-[#24376E] bg-white dark:bg-[#0D1A38] text-sm text-[#0B1633] dark:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          />

          {probeResult && (
            <div className="text-xs space-y-1.5">
              <p className="font-mono text-slate-600 dark:text-slate-300">
                Tokens: {probeResult.cleanedTokens.join(', ') || 'none'}
              </p>
              <p className="flex flex-wrap items-center gap-2 tabular-nums">
                <span className="font-mono font-semibold text-[#0B1633] dark:text-white">
                  Best match score: {probeResult.bestScore.toFixed(3)}
                </span>
                <span
                  className={`font-medium ${
                    probeResult.passes
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-amber-700 dark:text-amber-400'
                  }`}
                >
                  {probeResult.passes
                    ? 'Passes threshold (direct answer)'
                    : 'Below threshold (fallback + top 3 chips)'}
                </span>
              </p>
              {probeResult.topFaq && (
                <p className="text-slate-500 dark:text-slate-400">
                  Top FAQ: {probeResult.topFaq.faq.id} — {probeResult.topFaq.faq.question} (
                  {probeResult.topFaq.score.toFixed(3)})
                </p>
              )}
              {probeResult.topDoc && (
                <p className="text-slate-500 dark:text-slate-400">
                  Top Doc Chunk: {probeResult.topDoc.chunk.docName} #{probeResult.topDoc.chunk.index} (
                  {probeResult.topDoc.score.toFixed(3)})
                </p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Engine & Language Preferences */}
      <section className="rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-5 sm:p-6 divide-y divide-slate-100 dark:divide-[#1A2952]">
        <div className="pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#0B1633] dark:text-white">
              Server Gemini Hybrid Status
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {geminiStatus.geminiConfigured
                ? `Connected server-side (${geminiStatus.model}). API credentials remain on the server.`
                : 'Gemini API key is not currently active on the server. CampusAssist AI automatically runs using the local TF-IDF NLP engine.'}
            </p>
          </div>
          <span className="text-xs font-medium text-[#2563EB] dark:text-[#93C5FD] whitespace-nowrap">
            {geminiStatus.geminiConfigured ? 'Hybrid Ready' : 'Local NLP Fallback'}
          </span>
        </div>

        <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#0B1633] dark:text-white">
              Default Response Language
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Applies to AI Assistant replies and speech recognition defaults.
            </p>
          </div>
          <select
            value={settings.defaultLanguage}
            onChange={(e) =>
              onUpdateSettings({ defaultLanguage: e.target.value as 'en' | 'te' })
            }
            className="min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#24376E] bg-white dark:bg-[#081229] text-sm text-[#0B1633] dark:text-white"
          >
            <option value="en">English</option>
            <option value="te">Telugu (తెలుగు)</option>
          </select>
        </div>

        <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#0B1633] dark:text-white">
              Default Matching Mode
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Choose between Hybrid NLP + Gemini explanations or strictly offline local TF-IDF matching.
            </p>
          </div>
          <select
            value={settings.engineMode}
            onChange={(e) =>
              onUpdateSettings({ engineMode: e.target.value as 'hybrid' | 'local' })
            }
            className="min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#24376E] bg-white dark:bg-[#081229] text-sm text-[#0B1633] dark:text-white"
          >
            <option value="hybrid">Hybrid (Local NLP + Gemini)</option>
            <option value="local">Local TF-IDF NLP Only</option>
          </select>
        </div>

        <div className="py-4 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-[#0B1633] dark:text-white">
              Include Document Library (Client-Side RAG)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Score uploaded document chunks alongside FAQs and cite exact filenames.
            </p>
          </div>
          <button
            role="switch"
            aria-checked={settings.useDocumentRag}
            onClick={() => onUpdateSettings({ useDocumentRag: !settings.useDocumentRag })}
            className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer ${
              settings.useDocumentRag ? 'bg-[#2563EB]' : 'bg-slate-300 dark:bg-[#1E2E5C]'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform mt-0.5 ${
                settings.useDocumentRag ? 'translate-x-5.5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>

        <div className="py-4 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-[#0B1633] dark:text-white">
              Expand Technical Details by Default
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Automatically open tokens, cosine score, and processing method on every bot reply.
            </p>
          </div>
          <button
            role="switch"
            aria-checked={settings.expandTechByDefault}
            onClick={() =>
              onUpdateSettings({ expandTechByDefault: !settings.expandTechByDefault })
            }
            className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer ${
              settings.expandTechByDefault ? 'bg-[#2563EB]' : 'bg-slate-300 dark:bg-[#1E2E5C]'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform mt-0.5 ${
                settings.expandTechByDefault ? 'translate-x-5.5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>

        <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#0B1633] dark:text-white">
              Document Chunk Size (characters)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Used when chunking newly uploaded or pasted documents for client-side RAG.
            </p>
          </div>
          <select
            value={settings.chunkSize}
            onChange={(e) => onUpdateSettings({ chunkSize: Number(e.target.value) })}
            className="min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#24376E] bg-white dark:bg-[#081229] text-sm text-[#0B1633] dark:text-white tabular-nums"
          >
            <option value={320}>320 chars (fine-grained)</option>
            <option value={480}>480 chars (balanced)</option>
            <option value={720}>720 chars (broader context)</option>
          </select>
        </div>

        <div className="pt-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#0B1633] dark:text-white">
              Appearance
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Switch between crisp light mode and deep navy dark mode.
            </p>
          </div>
          <button
            onClick={() =>
              onUpdateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
            }
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-[#24376E] bg-white dark:bg-[#081229] text-sm font-medium text-[#0B1633] dark:text-white hover:bg-slate-50 dark:hover:bg-[#172855] cursor-pointer"
          >
            {settings.theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                Switch to Light
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-[#2563EB]" />
                Switch to Dark
              </>
            )}
          </button>
        </div>
      </section>

      {/* Data Management */}
      <section className="rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-[#0B1633] dark:text-white">
            Browser Data & Reset
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            All FAQs, documents, bookmarks, chat history, and analytics are stored locally in your browser.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onExportBackup}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-[#24376E] text-xs font-medium text-[#0B1633] dark:text-white hover:bg-slate-50 dark:hover:bg-[#172855] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export Backup JSON
          </button>
          <button
            onClick={onResetDemoData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-200 dark:border-rose-900 text-xs font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo Data
          </button>
        </div>
      </section>
    </div>
  );
}

'use client';

import React, { useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  FileText,
  MessageSquare,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import type { DocumentChunk, LibraryDocument } from '@/src/types';
import {
  formatBytes,
  matchDocumentChunks,
  type TfidfIndex,
} from '@/src/utils/nlpEngine';

interface DocumentLibraryViewProps {
  documents: LibraryDocument[];
  docIndex: TfidfIndex<DocumentChunk>;
  chunkSize: number;
  threshold: number;
  onAddDocument: (name: string, fileType: 'txt' | 'md' | 'paste', content: string) => void;
  onDeleteDocument: (docId: string) => void;
  onAskAboutDoc: (query: string) => void;
}

export function DocumentLibraryView({
  documents,
  docIndex,
  chunkSize,
  threshold,
  onAddDocument,
  onDeleteDocument,
  onAskAboutDoc,
}: DocumentLibraryViewProps) {
  const [pasteName, setPasteName] = useState('');
  const [pasteContent, setPasteContent] = useState('');
  const [testQuery, setTestQuery] = useState('');
  const [expandedDocId, setExpandedDocId] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const totalChunks = useMemo(
    () => documents.reduce((acc, doc) => acc + doc.chunks.length, 0),
    [documents]
  );

  const testMatches = useMemo(() => {
    const q = testQuery.trim();
    if (!q) return [];
    return matchDocumentChunks(q, docIndex, 4);
  }, [testQuery, docIndex]);

  const showNotice = (type: 'ok' | 'err', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4000);
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    for (const file of Array.from(files)) {
      const lower = file.name.toLowerCase();
      if (!lower.endsWith('.txt') && !lower.endsWith('.md')) {
        showNotice('err', `Skipped "${file.name}". Only .txt and .md files are supported.`);
        continue;
      }
      if (file.size > 1_500_000) {
        showNotice('err', `Skipped "${file.name}". Maximum file size is 1.5 MB.`);
        continue;
      }
      try {
        const text = await file.text();
        if (!text.trim()) {
          showNotice('err', `"${file.name}" appears to be empty.`);
          continue;
        }
        onAddDocument(file.name, lower.endsWith('.md') ? 'md' : 'txt', text);
        showNotice('ok', `Indexed "${file.name}" into TF-IDF chunks.`);
      } catch {
        showNotice('err', `Could not read "${file.name}".`);
      }
    }
  };

  const handlePasteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanContent = pasteContent.trim();
    if (!cleanContent) {
      showNotice('err', 'Paste some policy text or notes before adding a document.');
      return;
    }
    const cleanName =
      pasteName.trim() || `Campus_Note_${new Date().toISOString().slice(0, 10)}.txt`;
    onAddDocument(cleanName, 'paste', cleanContent);
    setPasteName('');
    setPasteContent('');
    showNotice('ok', `Indexed "${cleanName}" into client-side RAG storage.`);
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#0B1633] dark:text-white">
            Document Library
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Client-side Retrieval-Augmented Generation (RAG): upload handbooks, circulars, or notes to index and cite them in chat.
          </p>
        </div>
        <p className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
          {documents.length} docs · {totalChunks} chunks · {chunkSize} char window
        </p>
      </div>

      {notice && (
        <div
          role="status"
          className={`rounded-xl px-4 py-3 text-sm border ${
            notice.type === 'ok'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Upload + Paste Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* File Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            handleFiles(e.dataTransfer.files);
          }}
          className={`rounded-xl border-2 border-dashed p-8 flex flex-col items-center justify-center text-center transition-colors ${
            dragActive
              ? 'border-[#2563EB] bg-[#EFF4FF] dark:bg-[#14254E]'
              : 'border-slate-300 dark:border-[#24376E] bg-white dark:bg-[#0D1A38]'
          }`}
        >
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#EFF4FF] dark:bg-[#172855] text-[#2563EB] dark:text-[#9A8DFB] mb-3">
            <Upload className="w-5 h-5" />
          </span>
          <h2 className="text-base font-semibold text-[#0B1633] dark:text-white">
            Upload .txt or .md documents
          </h2>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-sm">
            Drag and drop campus handbooks, exam circulars, or notes. Files stay 100% in your browser.
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md,text/plain,text/markdown"
            multiple
            className="hidden"
            onChange={(e) => {
              handleFiles(e.target.files);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-5 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium transition-colors cursor-pointer"
          >
            Choose Files
          </button>
        </div>

        {/* Paste Text Form */}
        <form
          onSubmit={handlePasteSubmit}
          className="rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-5 space-y-3"
        >
          <h2 className="text-base font-semibold text-[#0B1633] dark:text-white">
            Or Paste Campus Text
          </h2>
          <div>
            <label
              htmlFor="paste-doc-name"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
            >
              Document Name
            </label>
            <input
              id="paste-doc-name"
              type="text"
              value={pasteName}
              onChange={(e) => setPasteName(e.target.value)}
              placeholder="e.g., Library_Rules_2026.txt"
              className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 dark:border-[#24376E] bg-white dark:bg-[#081229] text-sm text-[#0B1633] dark:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            />
          </div>
          <div>
            <label
              htmlFor="paste-doc-content"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
            >
              Content
            </label>
            <textarea
              id="paste-doc-content"
              rows={4}
              value={pasteContent}
              onChange={(e) => setPasteContent(e.target.value)}
              placeholder="Paste rules, schedules, or policy paragraphs to chunk and index..."
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-[#24376E] bg-white dark:bg-[#081229] text-sm text-[#0B1633] dark:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] resize-y"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B1633] dark:bg-[#2563EB] hover:bg-[#12214A] dark:hover:bg-[#1D4ED8] text-white text-sm font-medium transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add & Index Document
            </button>
          </div>
        </form>
      </section>

      {/* Interactive Chunk Retrieval Tester */}
      <section className="rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-5 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-[#0B1633] dark:text-white">
            Test Document Retrieval (TF-IDF Cosine Similarity)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Preview which document chunks score highest for a query before asking the assistant.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={testQuery}
              onChange={(e) => setTestQuery(e.target.value)}
              placeholder="e.g., laundry room timings or mid-semester exam dates..."
              className="w-full min-h-[42px] pl-10 pr-3 py-2 rounded-lg border border-slate-200 dark:border-[#24376E] bg-slate-50 dark:bg-[#081229] text-sm text-[#0B1633] dark:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            />
          </div>
          {testQuery.trim() && (
            <button
              onClick={() => onAskAboutDoc(testQuery.trim())}
              className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium whitespace-nowrap cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              Ask in Chat
            </button>
          )}
        </div>

        {testQuery.trim() && (
          <div className="space-y-2.5 pt-2">
            {testMatches.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No indexed chunks matched those tokens.
              </p>
            ) : (
              testMatches.map((m) => (
                <div
                  key={m.chunk.id}
                  className="rounded-lg bg-[#F5F7FC] dark:bg-[#081229] border border-slate-200 dark:border-[#1E2E5C] p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-1.5">
                    <span className="font-mono font-medium text-[#0B1633] dark:text-white">
                      {m.chunk.docName} · Chunk #{m.chunk.index}
                    </span>
                    <span
                      className={`font-mono tabular-nums font-semibold ${
                        m.score >= threshold
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      Match score: {m.score.toFixed(3)}{' '}
                      {m.score >= threshold ? '(above threshold)' : '(below threshold)'}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {m.chunk.text}
                  </p>
                  {m.matchedTerms.length > 0 && (
                    <p className="mt-1.5 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      Matched stems: {m.matchedTerms.join(', ')}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </section>

      {/* Indexed Documents List */}
      <section>
        <h2 className="text-base font-semibold text-[#0B1633] dark:text-white mb-3">
          Indexed Documents ({documents.length})
        </h2>

        {documents.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No documents indexed yet. Upload a .txt/.md file or paste text above to enable document-cited answers.
          </div>
        ) : (
          <div className="space-y-3">
            {documents.map((doc) => {
              const isOpen = expandedDocId === doc.id;
              return (
                <article
                  key={doc.id}
                  className="rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] overflow-hidden"
                >
                  <div className="p-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#EFF4FF] dark:bg-[#172855] text-[#2563EB] dark:text-[#9A8DFB] shrink-0">
                        <FileText className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-[#0B1633] dark:text-white truncate">
                          {doc.name}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5 tabular-nums">
                          <span className="uppercase">{doc.fileType}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatBytes(doc.sizeBytes)}</span>
                          <span aria-hidden="true">·</span>
                          <span>{doc.chunks.length} chunks</span>
                          <span aria-hidden="true">·</span>
                          <span>{new Date(doc.uploadedAt).toLocaleDateString()}</span>
                          {doc.isDemo && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>Demo document</span>
                            </>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => setExpandedDocId(isOpen ? null : doc.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#24376E] text-xs font-medium text-[#0B1633] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#172855] transition-colors cursor-pointer"
                      >
                        {isOpen ? (
                          <>
                            <ChevronUp className="w-3.5 h-3.5" />
                            Hide Chunks
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-3.5 h-3.5" />
                            View Chunks
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => onDeleteDocument(doc.id)}
                        aria-label={`Delete ${doc.name}`}
                        title="Delete document"
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="px-4 pb-4 pt-3 border-t border-slate-100 dark:border-[#1A2952] space-y-2.5 bg-[#F9FAFD] dark:bg-[#081229]">
                      {doc.chunks.map((chunk) => (
                        <div
                          key={chunk.id}
                          className="rounded-lg border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-3"
                        >
                          <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mb-1 tabular-nums">
                            Chunk #{chunk.index} · {chunk.tokenCount} indexed tokens
                          </p>
                          <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200 whitespace-pre-wrap">
                            {chunk.text}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

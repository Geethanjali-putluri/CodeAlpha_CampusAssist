'use client';

import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  MessageSquare,
  Search,
  Trash2,
} from 'lucide-react';
import type { BookmarkedReply, FaqItem } from '@/src/types';

interface BookmarksViewProps {
  faqs: FaqItem[];
  bookmarkedFaqIds: string[];
  bookmarkedReplies: BookmarkedReply[];
  onRemoveFaqBookmark: (faqId: string) => void;
  onRemoveReplyBookmark: (replyId: string) => void;
  onAskAi: (question: string) => void;
}

export function BookmarksView({
  faqs,
  bookmarkedFaqIds,
  bookmarkedReplies,
  onRemoveFaqBookmark,
  onRemoveReplyBookmark,
  onAskAi,
}: BookmarksViewProps) {
  const [tab, setTab] = useState<'faqs' | 'replies'>('faqs');
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const savedFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return faqs
      .filter((f) => bookmarkedFaqIds.includes(f.id))
      .filter(
        (f) =>
          !q ||
          f.question.toLowerCase().includes(q) ||
          f.answer.toLowerCase().includes(q) ||
          f.category.toLowerCase().includes(q)
      );
  }, [faqs, bookmarkedFaqIds, search]);

  const savedReplies = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookmarkedReplies
      .slice()
      .sort((a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime())
      .filter(
        (r) =>
          !q ||
          r.question.toLowerCase().includes(q) ||
          r.answer.toLowerCase().includes(q)
      );
  }, [bookmarkedReplies, search]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-semibold text-[#0B1633] dark:text-white">
          Bookmarks
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Your saved campus FAQs and assistant answers for quick reference before exams, applications, or deadlines.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0D1A38] border border-slate-200 dark:border-[#1E2E5C]">
          <button
            onClick={() => setTab('faqs')}
            className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
              tab === 'faqs'
                ? 'bg-white dark:bg-[#1D3166] text-[#0B1633] dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1633] dark:hover:text-white'
            }`}
          >
            Bookmarked FAQs ({bookmarkedFaqIds.length})
          </button>
          <button
            onClick={() => setTab('replies')}
            className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
              tab === 'replies'
                ? 'bg-white dark:bg-[#1D3166] text-[#0B1633] dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1633] dark:hover:text-white'
            }`}
          >
            Saved AI Replies ({bookmarkedReplies.length})
          </button>
        </div>

        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter saved items..."
            className="w-full min-h-[40px] pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] text-sm text-[#0B1633] dark:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          />
        </div>
      </div>

      {tab === 'faqs' ? (
        savedFaqs.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-10 text-center">
            <Bookmark className="w-7 h-7 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-[#0B1633] dark:text-white">
              No bookmarked FAQs match
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Click the bookmark icon on any card in the FAQ Explorer to save it here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {savedFaqs.map((faq) => (
              <article
                key={faq.id}
                className="rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                      <span className="font-mono">{faq.id}</span> · {faq.category}
                    </p>
                    <h2 className="text-base font-semibold text-[#0B1633] dark:text-white">
                      {faq.question}
                    </h2>
                  </div>
                  <button
                    onClick={() => onRemoveFaqBookmark(faq.id)}
                    aria-label="Remove bookmark"
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                  {faq.answer}
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={() => onAskAi(faq.question)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    Ask AI
                  </button>
                  <button
                    onClick={() => handleCopy(faq.id, faq.answer)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#24376E] text-xs font-medium text-[#0B1633] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#172855] cursor-pointer"
                  >
                    {copiedId === faq.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )
      ) : savedReplies.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-10 text-center">
          <Bookmark className="w-7 h-7 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
          <p className="text-sm font-medium text-[#0B1633] dark:text-white">
            No saved AI replies yet
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Bookmark any helpful response in the AI Assistant workspace to pin it here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {savedReplies.map((reply) => (
            <article
              key={reply.id}
              className="rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 tabular-nums">
                    {reply.processingMethod} · match score {reply.cosineScore.toFixed(3)} ·{' '}
                    {new Date(reply.savedAt).toLocaleDateString()}
                  </p>
                  <h2 className="text-base font-semibold text-[#0B1633] dark:text-white">
                    {reply.question}
                  </h2>
                </div>
                <button
                  onClick={() => onRemoveReplyBookmark(reply.id)}
                  aria-label="Remove saved reply"
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200 whitespace-pre-wrap">
                {reply.answer}
              </p>
              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => onAskAi(reply.question)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Ask follow-up
                </button>
                <button
                  onClick={() => handleCopy(reply.id, reply.answer)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#24376E] text-xs font-medium text-[#0B1633] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#172855] cursor-pointer"
                >
                  {copiedId === reply.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

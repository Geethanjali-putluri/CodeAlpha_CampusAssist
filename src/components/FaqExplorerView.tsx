'use client';

import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  Search,
  X,
} from 'lucide-react';
import { FAQ_CATEGORIES, type FaqCategory, type FaqItem } from '@/src/types';
import { getRelatedFaqs, matchFaqs, type TfidfIndex } from '@/src/utils/nlpEngine';

interface FaqExplorerViewProps {
  faqs: FaqItem[];
  faqIndex: TfidfIndex<FaqItem>;
  initialCategory: FaqCategory | 'All';
  bookmarkedFaqIds: string[];
  onCategoryChange: (cat: FaqCategory | 'All') => void;
  onToggleFaqBookmark: (faqId: string) => void;
  onAskAi: (question: string) => void;
}

export function FaqExplorerView({
  faqs,
  faqIndex,
  initialCategory,
  bookmarkedFaqIds,
  onCategoryChange,
  onToggleFaqBookmark,
  onAskAi,
}: FaqExplorerViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: faqs.length };
    for (const faq of faqs) {
      counts[faq.category] = (counts[faq.category] ?? 0) + 1;
    }
    return counts;
  }, [faqs]);

  const filteredFaqs = useMemo(() => {
    const byCategory =
      initialCategory === 'All'
        ? faqs
        : faqs.filter((f) => f.category === initialCategory);

    const q = searchQuery.trim().toLowerCase();
    if (!q) return byCategory;

    const nlpResults = matchFaqs(q, faqIndex, faqs.length).matches;
    const scoreMap = new Map<string, number>();
    nlpResults.forEach((m) => scoreMap.set(m.faq.id, m.score));

    return byCategory
      .filter((faq) => {
        const directMatch =
          faq.question.toLowerCase().includes(q) ||
          faq.answer.toLowerCase().includes(q) ||
          faq.id.toLowerCase().includes(q) ||
          faq.keywords.some((k) => k.toLowerCase().includes(q));
        return directMatch || (scoreMap.get(faq.id) ?? 0) >= 0.16;
      })
      .sort((a, b) => (scoreMap.get(b.id) ?? 0) - (scoreMap.get(a.id) ?? 0));
  }, [faqs, faqIndex, initialCategory, searchQuery]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#0B1633] dark:text-white">
            FAQ Explorer
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Search and explore {faqs.length} built-in demonstration college FAQs across {FAQ_CATEGORIES.length} campus categories.
          </p>
        </div>
        <p className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
          Showing {filteredFaqs.length} of {faqs.length}
        </p>
      </div>

      {/* Search bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by question, keyword, FAQ ID, or ask in natural language..."
          className="w-full min-h-[44px] pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] text-sm text-[#0B1633] dark:text-white placeholder:text-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Interactive Category Filter Pills */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter FAQs by category">
        {(['All', ...FAQ_CATEGORIES] as const).map((cat) => {
          const active = initialCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => onCategoryChange(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                active
                  ? 'bg-[#0B1633] dark:bg-[#2563EB] text-white'
                  : 'bg-white dark:bg-[#0D1A38] border border-slate-200 dark:border-[#1E2E5C] text-slate-600 dark:text-slate-300 hover:border-[#2563EB]/60 dark:hover:border-[#9A8DFB]/60'
              }`}
            >
              {cat} ({categoryCounts[cat] ?? 0})
            </button>
          );
        })}
      </div>

      {/* Expandable Q&A Cards */}
      {filteredFaqs.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-10 text-center">
          <p className="text-base font-medium text-[#0B1633] dark:text-white">
            No FAQs matched your filter
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Try clearing the search query or asking the AI Assistant directly.
          </p>
          <div className="mt-4 flex items-center justify-center gap-3">
            <button
              onClick={() => {
                setSearchQuery('');
                onCategoryChange('All');
              }}
              className="px-4 py-2 rounded-lg border border-slate-200 dark:border-[#1E2E5C] text-sm font-medium text-[#0B1633] dark:text-white hover:bg-slate-50 dark:hover:bg-[#172855] cursor-pointer"
            >
              Reset filters
            </button>
            {searchQuery.trim() && (
              <button
                onClick={() => onAskAi(searchQuery.trim())}
                className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium cursor-pointer"
              >
                Ask AI Assistant
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredFaqs.map((faq) => {
            const isOpen = Boolean(expandedIds[faq.id]);
            const isBookmarked = bookmarkedFaqIds.includes(faq.id);
            const related = isOpen ? getRelatedFaqs(faq, faqIndex, 3) : [];

            return (
              <article
                key={faq.id}
                className="rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] overflow-hidden transition-colors"
              >
                <div className="p-4 sm:p-5 flex items-start justify-between gap-4">
                  <button
                    onClick={() => toggleExpand(faq.id)}
                    aria-expanded={isOpen}
                    className="flex-1 text-left cursor-pointer min-w-0"
                  >
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 flex flex-wrap items-center gap-1.5">
                      <span className="font-mono">{faq.id}</span>
                      <span aria-hidden="true">·</span>
                      <span>{faq.category}</span>
                      {faq.isDemo && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>Demo data</span>
                        </>
                      )}
                    </p>
                    <h2 className="text-base font-semibold text-[#0B1633] dark:text-white leading-snug">
                      {faq.question}
                    </h2>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => onToggleFaqBookmark(faq.id)}
                      aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark FAQ'}
                      title={isBookmarked ? 'Remove bookmark' : 'Bookmark FAQ'}
                      className={`p-2 rounded-lg transition-colors cursor-pointer ${
                        isBookmarked
                          ? 'text-[#7C6CF6] bg-[#F5F3FF] dark:bg-[#231D4E]'
                          : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-[#172855] hover:text-[#0B1633] dark:hover:text-white'
                      }`}
                    >
                      <Bookmark
                        className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`}
                      />
                    </button>
                    <button
                      onClick={() => toggleExpand(faq.id)}
                      aria-label={isOpen ? 'Collapse answer' : 'Expand answer'}
                      className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-[#172855] hover:text-[#0B1633] dark:hover:text-white transition-colors cursor-pointer"
                    >
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="px-4 sm:px-5 pb-5 pt-3 border-t border-slate-100 dark:border-[#1A2952] space-y-4">
                    <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200 max-w-3xl">
                      {faq.answer}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Keywords: {faq.keywords.join(', ')}
                      </p>
                      <button
                        onClick={() => onAskAi(faq.question)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        Ask AI about this
                      </button>
                    </div>

                    {related.length > 0 && (
                      <div className="pt-3 border-t border-slate-100 dark:border-[#1A2952]">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                          Related Questions (TF-IDF similarity)
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {related.map((rel) => (
                            <button
                              key={rel.faq.id}
                              onClick={() => {
                                setExpandedIds((prev) => ({
                                  ...prev,
                                  [rel.faq.id]: true,
                                }));
                              }}
                              className="text-left px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#24376E] bg-[#F5F7FC] dark:bg-[#13224A] hover:border-[#2563EB] dark:hover:border-[#9A8DFB] text-xs text-[#0B1633] dark:text-slate-200 transition-colors cursor-pointer"
                            >
                              {rel.faq.question}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

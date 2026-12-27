'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  ArrowRight,
  Bookmark,
  Clock,
  MessageSquare,
  Send,
} from 'lucide-react';
import {
  FAQ_CATEGORIES,
  type BookmarkedReply,
  type FaqCategory,
  type FaqItem,
  type NavSection,
  type QueryLogEntry,
} from '@/src/types';
import { CATEGORY_DESCRIPTIONS } from '@/src/data/sampleFaqs';
import { CATEGORY_ICON_MAP } from '@/src/components/categoryIcons';

interface DashboardViewProps {
  faqs: FaqItem[];
  bookmarkedFaqIds: string[];
  bookmarkedReplies: BookmarkedReply[];
  queryLogs: QueryLogEntry[];
  documentCount: number;
  onQuickAsk: (question: string) => void;
  onSelectCategory: (category: FaqCategory) => void;
  onNavigate: (section: NavSection) => void;
}

const POPULAR_FAQ_IDS = ['ACA-001', 'EXM-002', 'SCH-001', 'INT-002', 'PLC-001', 'FEE-003'];

export function DashboardView({
  faqs,
  bookmarkedFaqIds,
  bookmarkedReplies,
  queryLogs,
  documentCount,
  onQuickAsk,
  onSelectCategory,
  onNavigate,
}: DashboardViewProps) {
  const [quickInput, setQuickInput] = useState('');
  const [imgError, setImgError] = useState(false);

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickInput.trim();
    if (!trimmed) return;
    setQuickInput('');
    onQuickAsk(trimmed);
  };

  const totalQueries = queryLogs.length;
  const answeredQueries = queryLogs.filter((q) => q.answered).length;
  const answerRate = totalQueries > 0 ? Math.round((answeredQueries / totalQueries) * 100) : 0;
  const totalBookmarks = bookmarkedFaqIds.length + bookmarkedReplies.length;

  const categoryCounts = new Map<FaqCategory, number>();
  for (const faq of faqs) {
    categoryCounts.set(faq.category, (categoryCounts.get(faq.category) ?? 0) + 1);
  }

  const popularFaqs = POPULAR_FAQ_IDS.map((id) => faqs.find((f) => f.id === id)).filter(
    (f): f is FaqItem => Boolean(f)
  );
  const displayedPopular = popularFaqs.length >= 4 ? popularFaqs : faqs.slice(0, 6);

  const recentQueries = [...queryLogs]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 5);

  const bookmarkedFaqs = faqs.filter((f) => bookmarkedFaqIds.includes(f.id)).slice(0, 4);

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Welcome Banner with crisp campus imagery */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-[#1E2E5C] bg-[#0B1633] text-white">
        {!imgError ? (
          <Image
            src="/campus-hero.jpg"
            alt="Modern university library campus at twilight"
            fill
            priority
            sizes="(max-width: 1200px) 100vw, 1152px"
            className="object-cover object-center opacity-55"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#0B1633] via-[#17347A] to-[#4C3FB5]"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#060D21]/92 via-[#0B1633]/80 to-[#1D3166]/45"
        />

        <div className="relative z-10 p-6 sm:p-8 lg:p-10 max-w-2xl">
          <p className="text-xs font-medium text-[#C4B5FD] mb-2">
            Student Workspace · Demonstration Knowledge Base
          </p>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight leading-tight text-white [text-wrap:balance]">
            Ask anything about campus life, rules, or academics.
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-200 leading-relaxed max-w-xl">
            Powered by an in-browser TF-IDF NLP matcher, your uploaded documents, and hybrid Gemini explanations in English and Telugu.
          </p>

          <form onSubmit={handleQuickSubmit} className="mt-6 flex flex-col sm:flex-row gap-2.5">
            <label htmlFor="dashboard-quick-ask" className="sr-only">
              Ask CampusAssist AI a question
            </label>
            <input
              id="dashboard-quick-ask"
              type="text"
              value={quickInput}
              onChange={(e) => setQuickInput(e.target.value)}
              placeholder="e.g., What is the minimum attendance requirement for exams?"
              className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-white/95 text-[#0B1633] placeholder:text-slate-500 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9A8DFB]"
            />
            <button
              type="submit"
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Send className="w-4 h-4" />
              Ask Assistant
            </button>
          </form>
        </div>
      </section>

      {/* Clean single-row KPI Summary */}
      <section
        aria-label="Workspace summary"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Knowledge Base FAQs</p>
          <p className="mt-1.5 text-2xl font-semibold text-[#0B1633] dark:text-white tabular-nums">
            {faqs.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {FAQ_CATEGORIES.length} categories · {documentCount} docs
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Queries Logged</p>
          <p className="mt-1.5 text-2xl font-semibold text-[#0B1633] dark:text-white tabular-nums">
            {totalQueries}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {answeredQueries} matched above threshold
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Match Resolution Rate</p>
          <p className="mt-1.5 text-2xl font-semibold text-[#2563EB] dark:text-[#93C5FD] tabular-nums">
            {answerRate}%
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Local TF-IDF + RAG logs
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Saved Bookmarks</p>
          <p className="mt-1.5 text-2xl font-semibold text-[#0B1633] dark:text-white tabular-nums">
            {totalBookmarks}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {bookmarkedFaqIds.length} FAQs · {bookmarkedReplies.length} replies
          </p>
        </div>
      </section>

      {/* 10 Clickable Category Cards */}
      <section>
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-lg font-semibold text-[#0B1633] dark:text-white">
              Browse by Campus Category
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Select a topic to open filtered demonstration FAQs.
            </p>
          </div>
          <button
            onClick={() => onNavigate('faqs')}
            className="text-sm font-medium text-[#2563EB] dark:text-[#93C5FD] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            View all
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {FAQ_CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICON_MAP[category];
            const count = categoryCounts.get(category) ?? 0;
            return (
              <button
                key={category}
                onClick={() => onSelectCategory(category)}
                className="group text-left rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-4 hover:border-[#2563EB]/60 dark:hover:border-[#9A8DFB]/60 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF4FF] dark:bg-[#172855] text-[#2563EB] dark:text-[#9A8DFB]">
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-mono text-slate-400 dark:text-slate-400 tabular-nums">
                    {count}
                  </span>
                </div>
                <p className="text-sm font-semibold text-[#0B1633] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-[#C4B5FD] transition-colors">
                  {category}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {CATEGORY_DESCRIPTIONS[category]}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Popular FAQs + Recently Asked + Bookmarked */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Popular FAQs */}
        <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="text-base font-semibold text-[#0B1633] dark:text-white">
              Popular Campus Questions
            </h2>
            <button
              onClick={() => onNavigate('assistant')}
              className="text-xs font-medium text-[#2563EB] dark:text-[#93C5FD] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open AI Assistant
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-[#1A2952]">
            {displayedPopular.map((faq) => (
              <div
                key={faq.id}
                className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-4"
              >
                <div className="min-w-0">
                  <button
                    onClick={() => onQuickAsk(faq.question)}
                    className="text-left text-sm font-medium text-[#0B1633] dark:text-slate-100 hover:text-[#2563EB] dark:hover:text-[#C4B5FD] transition-colors cursor-pointer"
                  >
                    {faq.question}
                  </button>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <span>{faq.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{faq.id}</span>
                  </p>
                </div>
                <button
                  onClick={() => onQuickAsk(faq.question)}
                  aria-label={`Ask AI about ${faq.question}`}
                  className="shrink-0 min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#2563EB] dark:text-[#93C5FD] hover:bg-[#EFF4FF] dark:hover:bg-[#172855] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Ask AI
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Side column: Recent queries & Bookmarked answers */}
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-[#0B1633] dark:text-white">
                Recently Asked
              </h2>
              <button
                onClick={() => onNavigate('history')}
                className="text-xs font-medium text-[#2563EB] dark:text-[#93C5FD] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                History
              </button>
            </div>
            {recentQueries.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No questions logged yet. Ask your first question above.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-[#1A2952]">
                {recentQueries.map((entry) => (
                  <li key={entry.id} className="py-2.5 first:pt-0 last:pb-0">
                    <button
                      onClick={() => onQuickAsk(entry.query)}
                      className="text-left text-sm text-[#0B1633] dark:text-slate-200 hover:text-[#2563EB] dark:hover:text-[#C4B5FD] line-clamp-1 cursor-pointer w-full"
                    >
                      {entry.query}
                    </button>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 tabular-nums">
                      <Clock className="w-3 h-3 shrink-0" />
                      <span>{entry.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{entry.cosineScore.toFixed(2)}</span>
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-[#0B1633] dark:text-white">
                Bookmarked Answers
              </h2>
              <button
                onClick={() => onNavigate('bookmarks')}
                className="text-xs font-medium text-[#2563EB] dark:text-[#93C5FD] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                All saved
              </button>
            </div>
            {bookmarkedFaqs.length === 0 && bookmarkedReplies.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Bookmark helpful FAQs or assistant answers to access them quickly here.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-[#1A2952]">
                {bookmarkedFaqs.map((faq) => (
                  <li key={faq.id} className="py-2.5 first:pt-0 last:pb-0">
                    <button
                      onClick={() => onQuickAsk(faq.question)}
                      className="text-left text-sm text-[#0B1633] dark:text-slate-200 hover:text-[#2563EB] dark:hover:text-[#C4B5FD] line-clamp-2 cursor-pointer flex items-start gap-2 w-full"
                    >
                      <Bookmark className="w-3.5 h-3.5 mt-0.5 text-[#7C6CF6] shrink-0 fill-[#7C6CF6]" />
                      <span>{faq.question}</span>
                    </button>
                  </li>
                ))}
                {bookmarkedReplies.slice(0, 2).map((reply) => (
                  <li key={reply.id} className="py-2.5 first:pt-0 last:pb-0">
                    <button
                      onClick={() => onNavigate('bookmarks')}
                      className="text-left text-sm text-[#0B1633] dark:text-slate-200 hover:text-[#2563EB] dark:hover:text-[#C4B5FD] line-clamp-2 cursor-pointer flex items-start gap-2 w-full"
                    >
                      <Bookmark className="w-3.5 h-3.5 mt-0.5 text-[#2563EB] shrink-0 fill-[#2563EB]" />
                      <span>{reply.question}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

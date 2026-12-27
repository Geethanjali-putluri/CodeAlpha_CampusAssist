'use client';

import React, { useMemo, useRef, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Download,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  FAQ_CATEGORIES,
  type FaqCategory,
  type FaqItem,
  type IndexStats,
  type QueryLogEntry,
} from '@/src/types';
import { faqsToCsv, parseCsvRows } from '@/src/utils/nlpEngine';

type AdminTab = 'analytics' | 'faqs' | 'review';

interface AdminPanelViewProps {
  faqs: FaqItem[];
  queryLogs: QueryLogEntry[];
  indexStats: IndexStats;
  docIndexStats: IndexStats;
  isDark: boolean;
  onAddFaq: (faq: Omit<FaqItem, 'id'> & { id?: string }) => void;
  onUpdateFaq: (faq: FaqItem) => void;
  onDeleteFaq: (id: string) => void;
  onImportFaqs: (items: FaqItem[]) => void;
  onRebuildIndex: () => void;
  onDismissUnanswered: (logId: string) => void;
}

const CHART_COLORS = ['#2563EB', '#7C6CF6', '#0EA5E9', '#10B981', '#F59E0B', '#EF4444'];

export function AdminPanelView({
  faqs,
  queryLogs,
  indexStats,
  docIndexStats,
  isDark,
  onAddFaq,
  onUpdateFaq,
  onDeleteFaq,
  onImportFaqs,
  onRebuildIndex,
  onDismissUnanswered,
}: AdminPanelViewProps) {
  const [tab, setTab] = useState<AdminTab>('analytics');
  const [faqSearch, setFaqSearch] = useState('');
  const [editingFaq, setEditingFaq] = useState<FaqItem | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [formQuestion, setFormQuestion] = useState('');
  const [formAnswer, setFormAnswer] = useState('');
  const [formCategory, setFormCategory] = useState<FaqCategory>('Academics');
  const [formKeywords, setFormKeywords] = useState('');
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const importRef = useRef<HTMLInputElement | null>(null);

  const flash = (type: 'ok' | 'err', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4000);
  };

  // --- Analytics Computations from Real localStorage queryLogs ---
  const analytics = useMemo(() => {
    const total = queryLogs.length;
    const answered = queryLogs.filter((l) => l.answered).length;
    const unanswered = total - answered;

    const categoryMap = new Map<string, number>();
    for (const cat of FAQ_CATEGORIES) categoryMap.set(cat, 0);
    let faqMatches = 0;
    let docMatches = 0;
    let hybridMatches = 0;
    let fallbackMatches = 0;
    let thumbsUp = 0;
    let thumbsDown = 0;
    let unrated = 0;

    for (const entry of queryLogs) {
      if (entry.category !== 'Unmatched' && entry.category !== 'Document') {
        categoryMap.set(entry.category, (categoryMap.get(entry.category) ?? 0) + 1);
      }
      if (entry.processingMethod === 'NLP FAQ Match') faqMatches++;
      else if (entry.processingMethod === 'Document Retrieval') docMatches++;
      else if (entry.processingMethod === 'Hybrid Gemini') hybridMatches++;
      else fallbackMatches++;

      if (entry.feedback === 'up') thumbsUp++;
      else if (entry.feedback === 'down') thumbsDown++;
      else unrated++;
    }

    const byCategory = Array.from(categoryMap.entries()).map(([category, count]) => ({
      name: category.length > 13 ? `${category.slice(0, 12)}…` : category,
      fullName: category,
      count,
    }));

    const answeredPie = [
      { name: 'Answered', value: answered },
      { name: 'Unanswered', value: unanswered },
    ].filter((d) => d.value > 0);

    const sourceData = [
      { name: 'NLP FAQ', value: faqMatches },
      { name: 'Doc RAG', value: docMatches },
      { name: 'Hybrid Gemini', value: hybridMatches },
      { name: 'Fallback', value: fallbackMatches },
    ];

    const feedbackPie = [
      { name: 'Thumbs Up', value: thumbsUp },
      { name: 'Thumbs Down', value: thumbsDown },
      { name: 'Unrated', value: unrated },
    ].filter((d) => d.value > 0);

    // Last 7 days daily activity
    const days: Array<{ dateKey: string; label: string; queries: number; answered: number }> = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      days.push({
        dateKey: key,
        label: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        queries: 0,
        answered: 0,
      });
    }
    const dayIndex = new Map(days.map((d, i) => [d.dateKey, i]));
    for (const entry of queryLogs) {
      const key = entry.timestamp.slice(0, 10);
      const idx = dayIndex.get(key);
      if (idx !== undefined) {
        days[idx].queries++;
        if (entry.answered) days[idx].answered++;
      }
    }

    const ratedTotal = thumbsUp + thumbsDown;
    const positivePct = ratedTotal > 0 ? Math.round((thumbsUp / ratedTotal) * 100) : 0;

    return {
      total,
      answered,
      unanswered,
      positivePct,
      thumbsUp,
      thumbsDown,
      byCategory,
      answeredPie,
      sourceData,
      feedbackPie,
      daily: days,
    };
  }, [queryLogs]);

  const filteredFaqs = useMemo(() => {
    const q = faqSearch.trim().toLowerCase();
    if (!q) return faqs;
    return faqs.filter(
      (f) =>
        f.id.toLowerCase().includes(q) ||
        f.question.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q) ||
        f.keywords.some((k) => k.toLowerCase().includes(q))
    );
  }, [faqs, faqSearch]);

  const unansweredLogs = useMemo(
    () =>
      queryLogs
        .filter((l) => !l.answered)
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()),
    [queryLogs]
  );

  const feedbackLogs = useMemo(
    () =>
      queryLogs
        .filter((l) => l.feedback === 'up' || l.feedback === 'down')
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()),
    [queryLogs]
  );

  const openNewForm = (prefillQuestion = '') => {
    setEditingFaq(null);
    setFormQuestion(prefillQuestion);
    setFormAnswer('');
    setFormCategory('Academics');
    setFormKeywords('');
    setShowForm(true);
    setTab('faqs');
  };

  const openEditForm = (faq: FaqItem) => {
    setEditingFaq(faq);
    setFormQuestion(faq.question);
    setFormAnswer(faq.answer);
    setFormCategory(faq.category);
    setFormKeywords(faq.keywords.join(', '));
    setShowForm(true);
  };

  const handleSaveFaq = (e: React.FormEvent) => {
    e.preventDefault();
    const q = formQuestion.trim();
    const a = formAnswer.trim();
    if (!q || !a) {
      flash('err', 'Both question and answer are required.');
      return;
    }
    const keywords = formKeywords
      .split(',')
      .map((k) => k.trim().toLowerCase())
      .filter(Boolean);

    if (editingFaq) {
      onUpdateFaq({
        ...editingFaq,
        question: q,
        answer: a,
        category: formCategory,
        keywords,
        isDemo: false,
        updatedAt: new Date().toISOString(),
      });
      flash('ok', `Updated FAQ ${editingFaq.id} and rebuilt TF-IDF index.`);
    } else {
      onAddFaq({
        question: q,
        answer: a,
        category: formCategory,
        keywords,
        isDemo: false,
        updatedAt: new Date().toISOString(),
      });
      flash('ok', 'Added new FAQ and rebuilt TF-IDF index.');
    }
    setShowForm(false);
    setEditingFaq(null);
  };

  const triggerDownload = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const lower = file.name.toLowerCase();
      let imported: FaqItem[] = [];

      if (lower.endsWith('.json')) {
        const parsed = JSON.parse(text) as unknown;
        if (!Array.isArray(parsed)) {
          throw new Error('JSON file must contain an array of FAQ objects.');
        }
        imported = parsed
          .map((item, idx): FaqItem | null => {
            if (!item || typeof item !== 'object') return null;
            const o = item as Record<string, unknown>;
            if (typeof o.question !== 'string' || typeof o.answer !== 'string') return null;
            const cat = FAQ_CATEGORIES.includes(o.category as FaqCategory)
              ? (o.category as FaqCategory)
              : 'Student Services';
            const kw = Array.isArray(o.keywords)
              ? o.keywords.filter((k): k is string => typeof k === 'string')
              : [];
            return {
              id: typeof o.id === 'string' && o.id.trim() ? o.id.trim() : `IMP-${Date.now().toString().slice(-4)}-${idx + 1}`,
              question: o.question.trim(),
              answer: o.answer.trim(),
              category: cat,
              keywords: kw,
              isDemo: false,
            };
          })
          .filter((x): x is FaqItem => x !== null);
      } else if (lower.endsWith('.csv')) {
        const rows = parseCsvRows(text);
        if (rows.length < 2) throw new Error('CSV must include a header row and at least one FAQ.');
        const header = rows[0].map((h) => h.toLowerCase());
        const qIdx = header.indexOf('question');
        const aIdx = header.indexOf('answer');
        const cIdx = header.indexOf('category');
        const idIdx = header.indexOf('id');
        const kIdx = header.indexOf('keywords');
        if (qIdx === -1 || aIdx === -1) {
          throw new Error('CSV header must include "question" and "answer" columns.');
        }
        imported = rows
          .slice(1)
          .map((r, idx): FaqItem | null => {
            const q = r[qIdx]?.trim();
            const a = r[aIdx]?.trim();
            if (!q || !a) return null;
            const rawCat = cIdx !== -1 ? r[cIdx]?.trim() : 'Student Services';
            const cat = FAQ_CATEGORIES.includes(rawCat as FaqCategory)
              ? (rawCat as FaqCategory)
              : 'Student Services';
            const kw =
              kIdx !== -1 && r[kIdx]
                ? r[kIdx]
                    .split(/[;,]/)
                    .map((s) => s.trim())
                    .filter(Boolean)
                : [];
            return {
              id: idIdx !== -1 && r[idIdx]?.trim() ? r[idIdx].trim() : `CSV-${Date.now().toString().slice(-4)}-${idx + 1}`,
              question: q,
              answer: a,
              category: cat,
              keywords: kw,
              isDemo: false,
            };
          })
          .filter((x): x is FaqItem => x !== null);
      } else {
        throw new Error('Please upload a .json or .csv file.');
      }

      if (imported.length === 0) {
        flash('err', 'No valid FAQ entries found in that file.');
        return;
      }
      onImportFaqs(imported);
      flash('ok', `Imported ${imported.length} FAQs and rebuilt the TF-IDF index.`);
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Failed to import FAQs.');
    }
  };

  const axisColor = isDark ? '#94A3B8' : '#64748B';
  const gridColor = isDark ? '#1E2E5C' : '#E2E8F0';
  const tooltipStyle = {
    backgroundColor: isDark ? '#0B1633' : '#FFFFFF',
    borderColor: isDark ? '#24376E' : '#E2E8F0',
    borderRadius: '10px',
    color: isDark ? '#EEF2FF' : '#0B1633',
    fontSize: '12px',
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#0B1633] dark:text-white">
            Admin Panel & Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage the FAQ knowledge base, rebuild TF-IDF vectors, inspect unanswered queries, and track live localStorage analytics.
          </p>
        </div>

        <button
          onClick={() => {
            onRebuildIndex();
            flash('ok', 'Rebuilt FAQ and Document Library TF-IDF indices.');
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] hover:bg-slate-50 dark:hover:bg-[#172855] text-sm font-medium text-[#0B1633] dark:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          Rebuild TF-IDF Index
        </button>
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

      {/* Sub-navigation Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0D1A38] border border-slate-200 dark:border-[#1E2E5C] w-fit">
        {(
          [
            { id: 'analytics', label: 'Analytics' },
            { id: 'faqs', label: `Manage FAQs (${faqs.length})` },
            { id: 'review', label: `Unanswered & Feedback (${unansweredLogs.length})` },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
              tab === item.id
                ? 'bg-white dark:bg-[#1D3166] text-[#0B1633] dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1633] dark:hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: ANALYTICS */}
      {tab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Total Queries</p>
              <p className="mt-1.5 text-2xl font-semibold text-[#0B1633] dark:text-white tabular-nums">
                {analytics.total}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {analytics.answered} answered · {analytics.unanswered} below threshold
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Positive Feedback Ratio</p>
              <p className="mt-1.5 text-2xl font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {analytics.positivePct}%
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {analytics.thumbsUp} helpful · {analytics.thumbsDown} needs work
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">FAQ TF-IDF Vocabulary</p>
              <p className="mt-1.5 text-2xl font-semibold text-[#0B1633] dark:text-white tabular-nums">
                {indexStats.vocabSize}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {indexStats.docCount} FAQs · {indexStats.buildTimeMs} ms build
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Document RAG Index</p>
              <p className="mt-1.5 text-2xl font-semibold text-[#0B1633] dark:text-white tabular-nums">
                {docIndexStats.docCount}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {docIndexStats.vocabSize} unique chunk terms
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Queries by Category */}
            <div className="rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-5">
              <h2 className="text-sm font-semibold text-[#0B1633] dark:text-white mb-4">
                Queries by Category
              </h2>
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.byCategory} margin={{ top: 6, right: 8, left: -16, bottom: 26 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: axisColor, fontSize: 11 }}
                      angle={-30}
                      textAnchor="end"
                      interval={0}
                    />
                    <YAxis tick={{ fill: axisColor, fontSize: 11 }} allowDecimals={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="count" name="Queries" fill="#2563EB" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Daily Activity */}
            <div className="rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-5">
              <h2 className="text-sm font-semibold text-[#0B1633] dark:text-white mb-4">
                Daily Activity (Last 7 Days)
              </h2>
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={analytics.daily} margin={{ top: 6, right: 12, left: -16, bottom: 6 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: axisColor, fontSize: 11 }} />
                    <YAxis tick={{ fill: axisColor, fontSize: 11 }} allowDecimals={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Line
                      type="monotone"
                      dataKey="queries"
                      name="Total Queries"
                      stroke="#2563EB"
                      strokeWidth={2.5}
                      dot={{ r: 3.5 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="answered"
                      name="Answered"
                      stroke="#7C6CF6"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Answered vs Unanswered */}
            <div className="rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-5">
              <h2 className="text-sm font-semibold text-[#0B1633] dark:text-white mb-4">
                Answered vs. Unanswered
              </h2>
              <div className="h-[240px] w-full">
                {analytics.answeredPie.length === 0 ? (
                  <p className="text-sm text-slate-500 pt-20 text-center">No query data yet.</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={analytics.answeredPie}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={56}
                        outerRadius={86}
                        paddingAngle={3}
                      >
                        {analytics.answeredPie.map((entry, idx) => (
                          <Cell
                            key={entry.name}
                            fill={entry.name === 'Answered' ? '#2563EB' : '#F59E0B'}
                            stroke="none"
                            data-idx={idx}
                          />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={tooltipStyle} />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Match Source Breakdown + Feedback */}
            <div className="rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-5">
              <h2 className="text-sm font-semibold text-[#0B1633] dark:text-white mb-4">
                FAQ vs. Document vs. Hybrid Matches
              </h2>
              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.sourceData} layout="vertical" margin={{ top: 6, right: 16, left: 10, bottom: 6 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                    <XAxis type="number" tick={{ fill: axisColor, fontSize: 11 }} allowDecimals={false} />
                    <YAxis type="category" dataKey="name" tick={{ fill: axisColor, fontSize: 11 }} width={92} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="value" name="Queries" radius={[0, 6, 6, 0]}>
                      {analytics.sourceData.map((item, i) => (
                        <Cell key={item.name} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Feedback Ratio */}
            <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-5">
              <h2 className="text-sm font-semibold text-[#0B1633] dark:text-white mb-4">
                Student Feedback Ratio
              </h2>
              <div className="h-[220px] w-full">
                {analytics.feedbackPie.length === 0 ? (
                  <p className="text-sm text-slate-500 pt-16 text-center">No feedback recorded yet.</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={analytics.feedbackPie}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={3}
                      >
                        {analytics.feedbackPie.map((entry) => (
                          <Cell
                            key={entry.name}
                            fill={
                              entry.name === 'Thumbs Up'
                                ? '#10B981'
                                : entry.name === 'Thumbs Down'
                                ? '#EF4444'
                                : '#94A3B8'
                            }
                            stroke="none"
                          />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={tooltipStyle} />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MANAGE FAQs */}
      {tab === 'faqs' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px] max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={faqSearch}
                onChange={(e) => setFaqSearch(e.target.value)}
                placeholder="Search FAQs by ID, question, or category..."
                className="w-full min-h-[40px] pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] text-sm text-[#0B1633] dark:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={importRef}
                type="file"
                accept=".json,.csv"
                className="hidden"
                onChange={handleImportFile}
              />
              <button
                onClick={() => importRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] hover:bg-slate-50 dark:hover:bg-[#172855] text-xs font-medium text-[#0B1633] dark:text-white cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Import JSON/CSV
              </button>
              <button
                onClick={() =>
                  triggerDownload(JSON.stringify(faqs, null, 2), 'campusassist_faqs.json', 'application/json')
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] hover:bg-slate-50 dark:hover:bg-[#172855] text-xs font-medium text-[#0B1633] dark:text-white cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export JSON
              </button>
              <button
                onClick={() => triggerDownload(faqsToCsv(faqs), 'campusassist_faqs.csv', 'text/csv')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] hover:bg-slate-50 dark:hover:bg-[#172855] text-xs font-medium text-[#0B1633] dark:text-white cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
              <button
                onClick={() => openNewForm()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add FAQ
              </button>
            </div>
          </div>

          {showForm && (
            <form
              onSubmit={handleSaveFaq}
              className="rounded-xl border border-[#2563EB]/40 dark:border-[#9A8DFB]/40 bg-white dark:bg-[#0D1A38] p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-[#0B1633] dark:text-white">
                  {editingFaq ? `Edit FAQ (${editingFaq.id})` : 'Create New FAQ'}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  aria-label="Close form"
                  className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Category
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as FaqCategory)}
                    className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 dark:border-[#24376E] bg-white dark:bg-[#081229] text-sm text-[#0B1633] dark:text-white"
                  >
                    {FAQ_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Keywords (comma separated)
                  </label>
                  <input
                    type="text"
                    value={formKeywords}
                    onChange={(e) => setFormKeywords(e.target.value)}
                    placeholder="e.g., exam, hall ticket, deadline"
                    className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 dark:border-[#24376E] bg-white dark:bg-[#081229] text-sm text-[#0B1633] dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Question
                </label>
                <input
                  type="text"
                  required
                  value={formQuestion}
                  onChange={(e) => setFormQuestion(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 dark:border-[#24376E] bg-white dark:bg-[#081229] text-sm text-[#0B1633] dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Answer
                </label>
                <textarea
                  rows={3}
                  required
                  value={formAnswer}
                  onChange={(e) => setFormAnswer(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-[#24376E] bg-white dark:bg-[#081229] text-sm text-[#0B1633] dark:text-white resize-y"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 dark:border-[#1E2E5C] text-sm font-medium text-[#0B1633] dark:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium cursor-pointer"
                >
                  {editingFaq ? 'Save Changes' : 'Create FAQ'}
                </button>
              </div>
            </form>
          )}

          {/* Table */}
          <div className="rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 dark:border-[#1E2E5C] bg-slate-50 dark:bg-[#081229] text-xs font-medium text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 whitespace-nowrap">ID</th>
                  <th className="px-4 py-3 whitespace-nowrap">Category</th>
                  <th className="px-4 py-3">Question</th>
                  <th className="px-4 py-3 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#1A2952]">
                {filteredFaqs.map((faq) => (
                  <tr key={faq.id} className="hover:bg-slate-50/70 dark:hover:bg-[#12214A]/60">
                    <td className="px-4 py-3 font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {faq.id}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {faq.category}
                    </td>
                    <td className="px-4 py-3 text-sm text-[#0B1633] dark:text-slate-100 max-w-md">
                      <p className="line-clamp-1 font-medium">{faq.question}</p>
                      <p className="line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                        {faq.answer}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => openEditForm(faq)}
                          aria-label={`Edit ${faq.id}`}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-[#2563EB] hover:bg-slate-100 dark:hover:bg-[#172855] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            onDeleteFaq(faq.id);
                            flash('ok', `Deleted FAQ ${faq.id} and updated TF-IDF index.`);
                          }}
                          aria-label={`Delete ${faq.id}`}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: UNANSWERED & FEEDBACK */}
      {tab === 'review' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-5 space-y-3">
            <h2 className="text-base font-semibold text-[#0B1633] dark:text-white">
              Unanswered Questions ({unansweredLogs.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Queries that fell below the cosine similarity threshold. Convert recurring gaps directly into FAQs.
            </p>
            {unansweredLogs.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">
                No unanswered questions in the log.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-[#1A2952]">
                {unansweredLogs.map((log) => (
                  <li key={log.id} className="py-3 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-[#0B1633] dark:text-white">
                        {log.query}
                      </p>
                      <span className="font-mono text-xs text-amber-700 dark:text-amber-400 tabular-nums shrink-0">
                        {log.cosineScore.toFixed(3)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      Tokens: {log.cleanedTokens.join(', ') || 'none'} ·{' '}
                      {new Date(log.timestamp).toLocaleDateString()}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openNewForm(log.query)}
                        className="px-2.5 py-1 rounded-md bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium cursor-pointer"
                      >
                        Convert to FAQ
                      </button>
                      <button
                        onClick={() => onDismissUnanswered(log.id)}
                        className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-[#24376E] text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#172855] cursor-pointer"
                      >
                        Remove log
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-5 space-y-3">
            <h2 className="text-base font-semibold text-[#0B1633] dark:text-white">
              Student Feedback Logs ({feedbackLogs.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Live thumbs-up and thumbs-down ratings saved from assistant replies.
            </p>
            {feedbackLogs.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">
                No student feedback submitted yet.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-[#1A2952]">
                {feedbackLogs.map((log) => (
                  <li key={log.id} className="py-3 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#0B1633] dark:text-white">
                        {log.query}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {log.processingMethod} · score {log.cosineScore.toFixed(2)} ·{' '}
                        {new Date(log.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-medium shrink-0 ${
                        log.feedback === 'up'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {log.feedback === 'up' ? (
                        <>
                          <ThumbsUp className="w-3.5 h-3.5" />
                          Helpful
                        </>
                      ) : (
                        <>
                          <ThumbsDown className="w-3.5 h-3.5" />
                          Flagged
                        </>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

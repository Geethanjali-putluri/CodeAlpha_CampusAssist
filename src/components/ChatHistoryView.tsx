'use client';

import React, { useMemo, useState } from 'react';
import {
  Download,
  MessageSquare,
  Search,
  Trash2,
} from 'lucide-react';
import type { ChatSession } from '@/src/types';

interface ChatHistoryViewProps {
  sessions: ChatSession[];
  activeSessionId: string;
  onResumeSession: (sessionId: string) => void;
  onDeleteSession: (sessionId: string) => void;
  onStartNewChat: () => void;
}

export function ChatHistoryView({
  sessions,
  activeSessionId,
  onResumeSession,
  onDeleteSession,
  onStartNewChat,
}: ChatHistoryViewProps) {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(
    sessions.find((s) => s.messages.length > 0)?.id ?? null
  );

  const nonEmptySessions = useMemo(
    () =>
      sessions
        .filter((s) => s.messages.length > 0)
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()),
    [sessions]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return nonEmptySessions;
    return nonEmptySessions.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  }, [nonEmptySessions, search]);

  const activePreview =
    filtered.find((s) => s.id === selectedId) ?? filtered[0] ?? null;

  const exportMarkdown = (session: ChatSession) => {
    const lines = [
      `# ${session.title}`,
      `Date: ${new Date(session.createdAt).toLocaleString()}`,
      '',
      ...session.messages.map((m) => {
        const who = m.role === 'user' ? '**Student**' : '**CampusAssist AI**';
        const meta = m.technical
          ? ` _(${m.technical.processingMethod}, match score ${m.technical.cosineScore.toFixed(3)})_`
          : '';
        return `${who}${meta}\n\n${m.content}\n`;
      }),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `campusassist_chat_${session.id}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#0B1633] dark:text-white">
            Chat History
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Browse, resume, or export your saved conversations stored in this browser.
          </p>
        </div>
        <button
          onClick={onStartNewChat}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium cursor-pointer whitespace-nowrap shrink-0"
        >
          <MessageSquare className="w-4 h-4" />
          New Conversation
        </button>
      </div>

      {nonEmptySessions.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-12 text-center">
          <p className="text-base font-semibold text-[#0B1633] dark:text-white">
            No saved conversations yet
          </p>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            Start chatting with CampusAssist AI and your conversations will automatically appear here.
          </p>
          <button
            onClick={onStartNewChat}
            className="mt-4 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium cursor-pointer"
          >
            Open AI Assistant
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Session List */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search conversations..."
                className="w-full min-h-[40px] pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] text-sm text-[#0B1633] dark:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              />
            </div>

            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
              {filtered.map((s) => {
                const isSelected = activePreview?.id === s.id;
                const isCurrent = s.id === activeSessionId;
                return (
                  <div
                    key={s.id}
                    className={`rounded-xl border p-3.5 transition-colors ${
                      isSelected
                        ? 'border-[#2563EB] dark:border-[#9A8DFB] bg-[#EFF4FF]/70 dark:bg-[#14254E]'
                        : 'border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] hover:border-slate-300 dark:hover:border-[#2B407D]'
                    }`}
                  >
                    <button
                      onClick={() => setSelectedId(s.id)}
                      className="w-full text-left cursor-pointer"
                    >
                      <p className="text-sm font-semibold text-[#0B1633] dark:text-white line-clamp-1">
                        {s.title}
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {s.messages.length} msgs ·{' '}
                        {new Date(s.updatedAt).toLocaleDateString()}
                        {isCurrent ? ' · Active' : ''}
                      </p>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Transcript Viewer */}
          <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-5 flex flex-col max-h-[660px]">
            {activePreview ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-[#1A2952]">
                  <div className="min-w-0">
                    <h2 className="text-base font-semibold text-[#0B1633] dark:text-white truncate">
                      {activePreview.title}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      Updated {new Date(activePreview.updatedAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => onResumeSession(activePreview.id)}
                      className="px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium cursor-pointer"
                    >
                      Resume Chat
                    </button>
                    <button
                      onClick={() => exportMarkdown(activePreview)}
                      title="Export as Markdown"
                      className="p-2 rounded-lg border border-slate-200 dark:border-[#24376E] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#172855] cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        onDeleteSession(activePreview.id);
                        setSelectedId(null);
                      }}
                      title="Delete conversation"
                      className="p-2 rounded-lg border border-slate-200 dark:border-[#24376E] text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto pt-4 space-y-3 pr-1">
                  {activePreview.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`rounded-xl p-3.5 text-sm ${
                        m.role === 'user'
                          ? 'bg-[#0B1633] dark:bg-[#1D3166] text-white ml-8'
                          : 'bg-[#F5F7FC] dark:bg-[#081229] text-[#0B1633] dark:text-slate-200 border border-slate-200/70 dark:border-[#1E2E5C] mr-4'
                      }`}
                    >
                      <p className="text-[11px] opacity-75 mb-1 font-medium">
                        {m.role === 'user' ? 'Student' : 'CampusAssist AI'}
                        {m.technical
                          ? ` · ${m.technical.processingMethod} · score ${m.technical.cosineScore.toFixed(3)}`
                          : ''}
                      </p>
                      <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-sm text-slate-500 py-16 text-center">
                Select a conversation to view its transcript.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

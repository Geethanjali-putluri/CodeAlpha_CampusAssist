'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bookmark,
  BookOpen,
  FileText,
  History,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Settings,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import type {
  AppSettings,
  BookmarkedReply,
  ChatMessage,
  ChatSession,
  EngineMode,
  FaqCategory,
  FaqItem,
  FeedbackValue,
  GeminiStatus,
  LibraryDocument,
  NavSection,
  ProcessingMethod,
  QueryLogEntry,
  ResponseLanguage,
} from '@/src/types';
import {
  buildDocumentIndex,
  buildFaqIndex,
  chunkDocument,
  matchDocumentChunks,
  matchFaqs,
} from '@/src/utils/nlpEngine';
import {
  DEFAULT_SETTINGS,
  STORAGE_KEYS,
  clearAndSeedDemoState,
  createSeedDocuments,
  loadAllState,
  safeSave,
} from '@/src/utils/storage';
import { SAMPLE_FAQS, createSeedQueryLogs } from '@/src/data/sampleFaqs';
import { CampusLogo } from '@/src/components/CampusLogo';
import { DashboardView } from '@/src/components/DashboardView';
import { AssistantView } from '@/src/components/AssistantView';
import { FaqExplorerView } from '@/src/components/FaqExplorerView';
import { DocumentLibraryView } from '@/src/components/DocumentLibraryView';
import { ChatHistoryView } from '@/src/components/ChatHistoryView';
import { BookmarksView } from '@/src/components/BookmarksView';
import { AdminPanelView } from '@/src/components/AdminPanelView';
import { SettingsView } from '@/src/components/SettingsView';

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'assistant', label: 'AI Assistant', icon: MessageSquare },
  { id: 'faqs', label: 'FAQ Explorer', icon: BookOpen },
  { id: 'documents', label: 'Document Library', icon: FileText },
  { id: 'history', label: 'Chat History', icon: History },
  { id: 'bookmarks', label: 'Bookmarks', icon: Bookmark },
  { id: 'admin', label: 'Admin Panel', icon: ShieldCheck },
  { id: 'settings', label: 'Settings', icon: Settings },
];

function formatChatTitle(text: string, maxLen = 64): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 24 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

function createEmptySession(): ChatSession {
  const now = new Date().toISOString();
  return {
    id: `CHAT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    title: 'New Conversation',
    createdAt: now,
    updatedAt: now,
    messages: [],
  };
}

export function CampusAssistApp() {
  const [hydrated, setHydrated] = useState(false);
  const [activeNav, setActiveNav] = useState<NavSection>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [faqCategoryFilter, setFaqCategoryFilter] = useState<FaqCategory | 'All'>('All');

  const [faqs, setFaqs] = useState<FaqItem[]>(SAMPLE_FAQS);
  const [documents, setDocuments] = useState<LibraryDocument[]>(() => createSeedDocuments(480));
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>('');
  const [bookmarkedFaqIds, setBookmarkedFaqIds] = useState<string[]>(['ACA-001', 'INT-002']);
  const [bookmarkedReplies, setBookmarkedReplies] = useState<BookmarkedReply[]>([]);
  const [queryLogs, setQueryLogs] = useState<QueryLogEntry[]>(() => createSeedQueryLogs());
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

  const [activeLanguage, setActiveLanguage] = useState<ResponseLanguage>('en');
  const [activeEngineMode, setActiveEngineMode] = useState<EngineMode>('hybrid');
  const [isSending, setIsSending] = useState(false);
  const [indexVersion, setIndexVersion] = useState(0);
  const [geminiStatus, setGeminiStatus] = useState<GeminiStatus>({
    geminiConfigured: false,
    model: 'gemini-3.5-flash-lite',
    checked: false,
  });

  const activeSessionRef = useRef<ChatSession | null>(null);

  // Hydrate from localStorage on mount & check server Gemini status
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const loaded = loadAllState();
      setFaqs(loaded.faqs);
      setDocuments(loaded.documents);
      setBookmarkedFaqIds(loaded.bookmarkedFaqIds);
      setBookmarkedReplies(loaded.bookmarkedReplies);
      setQueryLogs(loaded.queryLogs);
      setSettings(loaded.settings);
      setActiveLanguage(loaded.settings.defaultLanguage);
      setActiveEngineMode(loaded.settings.engineMode);

      if (loaded.sessions.length > 0) {
        setSessions(loaded.sessions);
        setActiveSessionId(loaded.sessions[0].id);
      } else {
        const fresh = createEmptySession();
        setSessions([fresh]);
        setActiveSessionId(fresh.id);
      }

      setHydrated(true);
    });

    fetch('/api/status')
      .then((res) => res.json())
      .then((data: { geminiConfigured?: boolean; model?: string }) => {
        if (cancelled) return;
        setGeminiStatus({
          geminiConfigured: Boolean(data.geminiConfigured),
          model: data.model || 'gemini-3.5-flash-lite',
          checked: true,
        });
      })
      .catch(() => {
        if (cancelled) return;
        setGeminiStatus({
          geminiConfigured: false,
          model: 'gemini-3.5-flash-lite',
          checked: true,
        });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Persist slices to localStorage after hydration
  useEffect(() => {
    if (!hydrated) return;
    safeSave(STORAGE_KEYS.faqs, faqs);
  }, [faqs, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    safeSave(STORAGE_KEYS.documents, documents);
  }, [documents, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    safeSave(STORAGE_KEYS.sessions, sessions);
  }, [sessions, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    safeSave(STORAGE_KEYS.bookmarkedFaqIds, bookmarkedFaqIds);
  }, [bookmarkedFaqIds, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    safeSave(STORAGE_KEYS.bookmarkedReplies, bookmarkedReplies);
  }, [bookmarkedReplies, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    safeSave(STORAGE_KEYS.queryLogs, queryLogs);
  }, [queryLogs, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    safeSave(STORAGE_KEYS.settings, settings);
  }, [settings, hydrated]);

  // Build real TF-IDF indices
  const faqIndex = useMemo(() => {
    void indexVersion;
    return buildFaqIndex(faqs);
  }, [faqs, indexVersion]);

  const docIndex = useMemo(() => {
    void indexVersion;
    return buildDocumentIndex(documents);
  }, [documents, indexVersion]);

  const activeSession = useMemo(() => {
    const found = sessions.find((s) => s.id === activeSessionId);
    return found ?? sessions[0] ?? createEmptySession();
  }, [sessions, activeSessionId]);

  useEffect(() => {
    activeSessionRef.current = activeSession;
  }, [activeSession]);

  const handleUpdateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      return next;
    });
    if (patch.defaultLanguage) setActiveLanguage(patch.defaultLanguage);
    if (patch.engineMode) setActiveEngineMode(patch.engineMode);
  }, []);

  const handleToggleTheme = () => {
    handleUpdateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' });
  };

  const handleNavigate = (section: NavSection) => {
    setActiveNav(section);
    setMobileMenuOpen(false);
  };

  const handleNewChat = useCallback(() => {
    const existingEmpty = sessions.find((s) => s.messages.length === 0);
    if (existingEmpty) {
      setActiveSessionId(existingEmpty.id);
    } else {
      const fresh = createEmptySession();
      setSessions((prev) => [fresh, ...prev]);
      setActiveSessionId(fresh.id);
    }
    setActiveNav('assistant');
    setMobileMenuOpen(false);
  }, [sessions]);

  const handleSendMessage = useCallback(
    async (rawText: string, targetSessionOverride?: ChatSession) => {
      const text = rawText.trim();
      if (!text || isSending) return;

      const currentSession =
        targetSessionOverride ?? activeSessionRef.current ?? activeSession;
      const targetSessionId = currentSession.id;
      const nowIso = new Date().toISOString();
      const firstTitle = formatChatTitle(text);

      const userMsg: ChatMessage = {
        id: `USR-${Date.now()}`,
        role: 'user',
        content: text,
        timestamp: nowIso,
        language: activeLanguage,
      };

      const historySnapshot = currentSession.messages.slice(-4).map((m) => ({
        role: m.role,
        content: m.content.slice(0, 260),
      }));

      setSessions((prev) => {
        const exists = prev.some((s) => s.id === targetSessionId);
        if (!exists) {
          return [
            {
              ...currentSession,
              title: firstTitle,
              updatedAt: nowIso,
              messages: [userMsg],
            },
            ...prev,
          ];
        }
        return prev.map((s) =>
          s.id === targetSessionId
            ? {
                ...s,
                title: s.messages.length === 0 ? firstTitle : s.title,
                updatedAt: nowIso,
                messages: [...s.messages, userMsg],
              }
            : s
        );
      });

      setIsSending(true);
      const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();

      try {
        // 1. Run local TF-IDF FAQ matching
        const { preprocess, matches: faqMatches } = matchFaqs(text, faqIndex, 5);
        const topFaq = faqMatches[0] ?? null;
        const threshold = settings.similarityThreshold;
        const faqPassed = topFaq !== null && topFaq.score >= threshold;

        // 2. Run local TF-IDF Document Library chunk retrieval
        const docMatches = settings.useDocumentRag
          ? matchDocumentChunks(text, docIndex, 3)
          : [];
        const topDoc = docMatches[0] ?? null;
        const docPassed = topDoc !== null && topDoc.score >= threshold;

        const bestScore = Math.max(topFaq?.score ?? 0, topDoc?.score ?? 0);
        const docDominates = docPassed && (!faqPassed || (topDoc?.score ?? 0) > (topFaq?.score ?? 0) + 0.04);

        const top3Suggestions = faqMatches.slice(0, 3).map((m) => ({
          id: m.faq.id,
          question: m.faq.question,
          category: m.faq.category,
          score: m.score,
        }));

        const citedDocs = docMatches
          .filter((d) => d.score >= threshold * 0.85)
          .map((d) => ({
            docName: d.chunk.docName,
            chunkIndex: d.chunk.index,
            score: d.score,
            excerpt: d.chunk.text.slice(0, 220),
          }));

        let replyText = '';
        let processingMethod: ProcessingMethod = 'Below Threshold Fallback';
        let geminiUsed = false;
        let geminiFallbackReason: string | undefined;
        let isFallback = false;

        const shouldCallGemini =
          activeEngineMode === 'hybrid' && geminiStatus.geminiConfigured;

        if (shouldCallGemini) {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 15500);
          try {
            const res = await fetch('/api/chat', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              signal: controller.signal,
              body: JSON.stringify({
                query: text,
                language: activeLanguage,
                conversationHistory: historySnapshot,
                threshold,
                faqMatch: faqPassed && topFaq
                  ? {
                      id: topFaq.faq.id,
                      question: topFaq.faq.question,
                      answer: topFaq.faq.answer,
                      category: topFaq.faq.category,
                      score: topFaq.score,
                    }
                  : null,
                topFaqs: top3Suggestions.map((s) => {
                  const full = faqs.find((f) => f.id === s.id);
                  return {
                    id: s.id,
                    question: s.question,
                    answer: full?.answer ?? '',
                    category: s.category,
                    score: s.score,
                  };
                }),
                docMatches: docMatches
                  .filter((d) => d.score >= threshold * 0.75)
                  .slice(0, 2)
                  .map((d) => ({
                    docName: d.chunk.docName,
                    chunkIndex: d.chunk.index,
                    text: d.chunk.text,
                    score: d.score,
                  })),
              }),
            });

            if (!res.ok) {
              geminiFallbackReason = `Hybrid AI unavailable (HTTP ${res.status}) — showing Local NLP match`;
            } else {
              const data = (await res.json()) as {
                ok?: boolean;
                text?: string;
                fallback?: boolean;
                timedOut?: boolean;
                reason?: string;
              };

              if (data.ok && data.text) {
                replyText = data.text;
                geminiUsed = true;
                processingMethod = 'Hybrid Gemini';
                isFallback = !faqPassed && !docPassed;
              } else {
                geminiFallbackReason =
                  data.reason ||
                  (data.timedOut
                    ? 'Hybrid AI timed out (15s) — showing Local NLP match'
                    : 'Hybrid AI unavailable — showing Local NLP match');
              }
            }
          } catch (err) {
            const isAbort =
              (err instanceof DOMException && err.name === 'AbortError') ||
              (err instanceof Error && err.name === 'AbortError');
            geminiFallbackReason = isAbort
              ? 'Hybrid AI timed out (15s) — showing Local NLP match'
              : 'Hybrid AI unavailable — showing Local NLP match';
          } finally {
            clearTimeout(timeoutId);
          }
        } else if (activeEngineMode === 'hybrid' && !geminiStatus.geminiConfigured) {
          geminiFallbackReason = 'Gemini API key unavailable — showing Local NLP match';
        }

        // Local NLP FAQ / Document Retrieval / Fallback answer when Gemini wasn't used
        if (!geminiUsed) {
          if (docDominates && topDoc) {
            processingMethod = 'Document Retrieval';
            const sourceCitation = `**Source document:** \`${topDoc.chunk.docName}\` (Chunk #${topDoc.chunk.index})`;
            const intro =
              activeLanguage === 'te'
                ? '*(గమనిక: Gemini అందుబాటులో లేనందున స్థానిక డాక్యుమెంట్ రిట్రీవల్ ఫలితం చూపబడుతోంది.)*\n\n'
                : '';
            replyText = `${intro}${topDoc.chunk.text}\n\n${sourceCitation}`;
            if (faqPassed && topFaq) {
              replyText += `\n\n**Related FAQ (${topFaq.faq.id}):** ${topFaq.faq.answer}`;
            }
          } else if (faqPassed && topFaq) {
            processingMethod = 'NLP FAQ Match';
            const intro =
              activeLanguage === 'te'
                ? '*(గమనిక: Gemini కీ అందుబాటులో లేనందున స్థానిక NLP FAQ సమాధానం చూపబడుతోంది.)*\n\n'
                : '';
            replyText = `${intro}${topFaq.faq.answer}`;
            if (docPassed && topDoc) {
              replyText += `\n\n**Also found in \`${topDoc.chunk.docName}\` (Chunk #${topDoc.chunk.index}):**\n${topDoc.chunk.text}`;
            }
          } else {
            processingMethod = 'Below Threshold Fallback';
            isFallback = true;
            replyText =
              activeLanguage === 'te'
                ? `మీ ప్రశ్నకు నా క్యాంపస్ FAQ డేటాబేస్‌లో లేదా అప్‌లోడ్ చేసిన డాక్యుమెంట్లలో తగినంత ఖచ్చితమైన సమాచారం దొరకలేదు (ఉత్తమ స్కోర్ **${bestScore.toFixed(3)}** < పరిమితి **${threshold.toFixed(2)}**). దయచేసి క్రింద ఉన్న సమీప FAQ లలో ఒకదాన్ని ఎంచుకోండి లేదా సంబంధిత కళాశాల కార్యాలయాన్ని సంప్రదించండి.`
                : `I couldn't find a strong verified match for that question in the campus FAQs or Document Library (best cosine match score **${bestScore.toFixed(3)}**, below your threshold of **${threshold.toFixed(2)}**).\n\nPlease try rephrasing your question, upload a relevant handbook document in the **Document Library**, or select one of the closest FAQs below.`;
          }
        }

        const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();
        const latencyMs = Math.max(1, Math.round(t1 - t0));

        const botMsgId = `BOT-${Date.now()}`;
        const botMsg: ChatMessage = {
          id: botMsgId,
          role: 'assistant',
          content: replyText,
          timestamp: new Date().toISOString(),
          language: activeLanguage,
          bookmarked: false,
          feedback: null,
          isFallback,
          suggestedFollowUps: isFallback
            ? top3Suggestions
            : faqMatches
                .slice(1, 3)
                .filter((m) => m.score >= 0.12)
                .map((m) => ({
                  id: m.faq.id,
                  question: m.faq.question,
                  category: m.faq.category,
                  score: m.score,
                })),
          technical: {
            rawQuery: text,
            cleanedTokens: preprocess.cleanedTokens,
            rawTokens: preprocess.rawTokens,
            removedStopWords: preprocess.removedStopWords,
            matchedFaqId: faqPassed && topFaq ? topFaq.faq.id : null,
            matchedFaqQuestion: faqPassed && topFaq ? topFaq.faq.question : null,
            matchedCategory: faqPassed && topFaq ? topFaq.faq.category : null,
            citedDocuments: citedDocs,
            cosineScore: Math.round(bestScore * 1000) / 1000,
            thresholdUsed: threshold,
            processingMethod,
            language: activeLanguage,
            fallbackSuggestions: top3Suggestions,
            geminiUsed,
            geminiFallbackReason,
            latencyMs,
          },
        };

        setSessions((prev) =>
          prev.map((s) =>
            s.id === targetSessionId
              ? {
                  ...s,
                  updatedAt: botMsg.timestamp,
                  messages: [...s.messages, botMsg],
                }
              : s
          )
        );

        const logCategory: QueryLogEntry['category'] =
          docDominates && topDoc
            ? 'Document'
            : faqPassed && topFaq
            ? topFaq.faq.category
            : 'Unmatched';

        const logEntry: QueryLogEntry = {
          id: `LOG-${Date.now()}`,
          query: text,
          category: logCategory,
          answered: faqPassed || docPassed,
          processingMethod,
          cosineScore: Math.round(bestScore * 1000) / 1000,
          threshold,
          cleanedTokens: preprocess.cleanedTokens,
          matchedFaqId: faqPassed && topFaq ? topFaq.faq.id : null,
          citedDocName: docPassed && topDoc ? topDoc.chunk.docName : null,
          feedback: null,
          language: activeLanguage,
          timestamp: botMsg.timestamp,
          messageId: botMsgId,
          sessionId: targetSessionId,
        };
        setQueryLogs((prev) => [logEntry, ...prev]);
      } finally {
        setIsSending(false);
      }
    },
    [
      activeSession,
      activeLanguage,
      activeEngineMode,
      faqIndex,
      docIndex,
      faqs,
      settings.similarityThreshold,
      settings.useDocumentRag,
      geminiStatus.geminiConfigured,
      isSending,
    ]
  );

  const handleQuickAsk = (question: string) => {
    const trimmed = question.trim();
    if (!trimmed) return;
    const current = activeSessionRef.current ?? activeSession;
    let targetSession = current;
    if (current.messages.length > 0) {
      targetSession = createEmptySession();
      setSessions((prev) => [targetSession, ...prev]);
      setActiveSessionId(targetSession.id);
      activeSessionRef.current = targetSession;
    }
    setActiveNav('assistant');
    setMobileMenuOpen(false);
    void handleSendMessage(trimmed, targetSession);
  };

  const handleToggleFaqBookmark = (faqId: string) => {
    setBookmarkedFaqIds((prev) =>
      prev.includes(faqId) ? prev.filter((id) => id !== faqId) : [faqId, ...prev]
    );
  };

  const handleToggleReplyBookmark = (message: ChatMessage) => {
    const isNowSaved = !message.bookmarked;
    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSession.id
          ? {
              ...s,
              messages: s.messages.map((m) =>
                m.id === message.id ? { ...m, bookmarked: isNowSaved } : m
              ),
            }
          : s
      )
    );

    if (isNowSaved) {
      const idx = activeSession.messages.findIndex((m) => m.id === message.id);
      const prevUserMsg =
        idx > 0 && activeSession.messages[idx - 1].role === 'user'
          ? activeSession.messages[idx - 1].content
          : message.technical?.rawQuery || 'Campus Question';

      const newBookmark: BookmarkedReply = {
        id: `BMR-${Date.now()}`,
        messageId: message.id,
        sessionId: activeSession.id,
        question: prevUserMsg,
        answer: message.content,
        processingMethod: message.technical?.processingMethod ?? 'NLP FAQ Match',
        matchedFaqId: message.technical?.matchedFaqId ?? null,
        category: message.technical?.matchedCategory ?? null,
        cosineScore: message.technical?.cosineScore ?? 0,
        savedAt: new Date().toISOString(),
      };
      setBookmarkedReplies((prev) => [newBookmark, ...prev]);
    } else {
      setBookmarkedReplies((prev) => prev.filter((b) => b.messageId !== message.id));
    }
  };

  const handleFeedback = (messageId: string, feedback: FeedbackValue) => {
    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSession.id
          ? {
              ...s,
              messages: s.messages.map((m) =>
                m.id === messageId ? { ...m, feedback } : m
              ),
            }
          : s
      )
    );
    setQueryLogs((prev) =>
      prev.map((log) => (log.messageId === messageId ? { ...log, feedback } : log))
    );
  };

  const handleAddDocument = (name: string, fileType: 'txt' | 'md' | 'paste', content: string) => {
    const id = `DOC-${Date.now()}`;
    const chunks = chunkDocument(id, name, content, settings.chunkSize, 80);
    const newDoc: LibraryDocument = {
      id,
      name,
      fileType,
      sizeBytes: new Blob([content]).size,
      content,
      chunks,
      uploadedAt: new Date().toISOString(),
      isDemo: false,
    };
    setDocuments((prev) => [newDoc, ...prev]);
  };

  const handleDeleteDocument = (docId: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== docId));
  };

  const handleAddFaq = (faq: Omit<FaqItem, 'id'> & { id?: string }) => {
    const prefix = faq.category.slice(0, 3).toUpperCase().replace(/[^A-Z]/g, 'X');
    const id = faq.id?.trim() || `${prefix}-${Math.floor(100 + Math.random() * 900)}`;
    setFaqs((prev) => [{ ...faq, id }, ...prev]);
  };

  const handleUpdateFaq = (updated: FaqItem) => {
    setFaqs((prev) => prev.map((f) => (f.id === updated.id ? updated : f)));
  };

  const handleDeleteFaq = (id: string) => {
    setFaqs((prev) => prev.filter((f) => f.id !== id));
    setBookmarkedFaqIds((prev) => prev.filter((bid) => bid !== id));
  };

  const handleImportFaqs = (items: FaqItem[]) => {
    setFaqs((prev) => {
      const map = new Map(prev.map((f) => [f.id, f]));
      for (const item of items) {
        map.set(item.id, item);
      }
      return Array.from(map.values());
    });
  };

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      faqs,
      documents,
      sessions,
      bookmarkedFaqIds,
      bookmarkedReplies,
      queryLogs,
      settings,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `campusassist_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetDemoData = () => {
    const fresh = clearAndSeedDemoState();
    const emptyChat = createEmptySession();
    setFaqs(fresh.faqs);
    setDocuments(fresh.documents);
    setSessions([emptyChat]);
    setActiveSessionId(emptyChat.id);
    setBookmarkedFaqIds(fresh.bookmarkedFaqIds);
    setBookmarkedReplies(fresh.bookmarkedReplies);
    setQueryLogs(fresh.queryLogs);
    setSettings(fresh.settings);
    setActiveLanguage(fresh.settings.defaultLanguage);
    setActiveEngineMode(fresh.settings.engineMode);
    setFaqCategoryFilter('All');
    setIndexVersion((v) => v + 1);
    setShowResetConfirm(false);
    setActiveNav('dashboard');
  };

  const statusLabel = geminiStatus.checked
    ? geminiStatus.geminiConfigured && activeEngineMode === 'hybrid'
      ? 'Hybrid Gemini + NLP'
      : 'Local NLP Active'
    : 'Checking engine...';

  return (
    <div
      className={`flex flex-col bg-[#F6F8FC] dark:bg-[#070E20] text-[#0B1633] dark:text-[#EEF2FF] ${
        activeNav === 'assistant' ? 'h-dvh overflow-hidden' : 'min-h-screen'
      }`}
    >
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 shrink-0 h-16 px-4 lg:px-6 border-b border-slate-200 dark:border-[#1A2952] bg-white/95 dark:bg-[#0B1633]/95 backdrop-blur-sm flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#172855] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            className="flex items-center gap-2.5 min-w-0 cursor-pointer text-left"
          >
            <CampusLogo size={32} className="shrink-0" />
            <div className="min-w-0">
              <p className="font-display text-base font-bold tracking-tight text-[#0B1633] dark:text-white leading-none whitespace-nowrap">
                CampusAssist AI
              </p>
              <p className="hidden sm:block text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 whitespace-nowrap">
                Your intelligent campus companion
              </p>
            </div>
          </button>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <span className="hidden md:inline-block text-xs font-medium text-[#2563EB] dark:text-[#93C5FD] whitespace-nowrap">
            {statusLabel}
          </span>

          <button
            type="button"
            onClick={handleToggleTheme}
            aria-label={settings.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={settings.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] text-slate-600 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#172855] transition-colors cursor-pointer"
          >
            {settings.theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-[#0B1633]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowResetConfirm(true)}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] hover:bg-slate-50 dark:hover:bg-[#172855] text-xs font-medium text-[#0B1633] dark:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset Demo Data</span>
            <span className="sm:hidden">Reset</span>
          </button>
        </div>
      </header>

      <div className="flex flex-1 min-h-0 relative">
        {/* Desktop Collapsible Left Sidebar */}
        <aside
          className={`hidden lg:flex flex-col border-r border-slate-200 dark:border-[#1A2952] bg-white dark:bg-[#0B1633] transition-[width] duration-200 shrink-0 ${
            sidebarCollapsed ? 'w-[72px]' : 'w-[244px]'
          }`}
        >
          <nav className="flex-1 p-3 space-y-1" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigate(item.id)}
                  title={sidebarCollapsed ? item.label : undefined}
                  className={`w-full min-h-[42px] flex items-center gap-3 px-3 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#EFF4FF] dark:bg-[#172855] text-[#2563EB] dark:text-[#C4B5FD]'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#12214A] hover:text-[#0B1633] dark:hover:text-white'
                  } ${sidebarCollapsed ? 'justify-center px-0' : ''}`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {!sidebarCollapsed && <span>{item.label}</span>}
                </button>
              );
            })}
          </nav>

          <div className="p-3 border-t border-slate-100 dark:border-[#1A2952]">
            <button
              onClick={() => setSidebarCollapsed((c) => !c)}
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className={`w-full min-h-[38px] flex items-center gap-2 px-3 rounded-lg text-xs font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-[#12214A] hover:text-[#0B1633] dark:hover:text-white transition-colors cursor-pointer ${
                sidebarCollapsed ? 'justify-center px-0' : ''
              }`}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <>
                  <PanelLeftClose className="w-4 h-4" />
                  <span>Collapse Sidebar</span>
                </>
              )}
            </button>
          </div>
        </aside>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                onClick={() => setMobileMenuOpen(false)}
                className="fixed inset-0 z-40 bg-[#060D21]/55 lg:hidden"
              />
              <motion.aside
                initial={{ x: -260 }}
                animate={{ x: 0 }}
                exit={{ x: -260 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="fixed inset-y-0 left-0 z-50 w-[260px] bg-white dark:bg-[#0B1633] border-r border-slate-200 dark:border-[#1A2952] flex flex-col lg:hidden"
              >
                <div className="h-16 px-4 border-b border-slate-200 dark:border-[#1A2952] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CampusLogo size={28} />
                    <span className="font-display text-sm font-bold text-[#0B1633] dark:text-white">
                      CampusAssist AI
                    </span>
                  </div>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close navigation menu"
                    className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-[#172855] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = activeNav === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleNavigate(item.id)}
                        className={`w-full min-h-[44px] flex items-center gap-3 px-3 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#EFF4FF] dark:bg-[#172855] text-[#2563EB] dark:text-[#C4B5FD]'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#12214A]'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
                <div className="p-4 border-t border-slate-100 dark:border-[#1A2952] text-xs text-slate-500 dark:text-slate-400">
                  {statusLabel}
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Main Content Viewport */}
        <main
          className={
            activeNav === 'assistant'
              ? 'flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden px-4 pt-4 pb-3 sm:px-6 sm:pt-5 sm:pb-4 lg:px-8'
              : 'flex-1 min-w-0 overflow-y-auto p-4 sm:p-6 lg:p-8'
          }
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeNav}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className={activeNav === 'assistant' ? 'flex-1 min-h-0 flex flex-col' : undefined}
            >
              {activeNav === 'dashboard' && (
                <DashboardView
                  faqs={faqs}
                  bookmarkedFaqIds={bookmarkedFaqIds}
                  bookmarkedReplies={bookmarkedReplies}
                  queryLogs={queryLogs}
                  documentCount={documents.length}
                  onQuickAsk={handleQuickAsk}
                  onSelectCategory={(cat) => {
                    setFaqCategoryFilter(cat);
                    setActiveNav('faqs');
                  }}
                  onNavigate={handleNavigate}
                />
              )}

              {activeNav === 'assistant' && (
                <AssistantView
                  session={activeSession}
                  settings={settings}
                  geminiStatus={geminiStatus}
                  isSending={isSending}
                  activeLanguage={activeLanguage}
                  activeEngineMode={activeEngineMode}
                  onChangeLanguage={setActiveLanguage}
                  onChangeEngineMode={setActiveEngineMode}
                  onSendMessage={handleSendMessage}
                  onNewChat={handleNewChat}
                  onToggleBookmark={handleToggleReplyBookmark}
                  onFeedback={handleFeedback}
                />
              )}

              {activeNav === 'faqs' && (
                <FaqExplorerView
                  faqs={faqs}
                  faqIndex={faqIndex}
                  initialCategory={faqCategoryFilter}
                  bookmarkedFaqIds={bookmarkedFaqIds}
                  onCategoryChange={setFaqCategoryFilter}
                  onToggleFaqBookmark={handleToggleFaqBookmark}
                  onAskAi={handleQuickAsk}
                />
              )}

              {activeNav === 'documents' && (
                <DocumentLibraryView
                  documents={documents}
                  docIndex={docIndex}
                  chunkSize={settings.chunkSize}
                  threshold={settings.similarityThreshold}
                  onAddDocument={handleAddDocument}
                  onDeleteDocument={handleDeleteDocument}
                  onAskAboutDoc={handleQuickAsk}
                />
              )}

              {activeNav === 'history' && (
                <ChatHistoryView
                  sessions={sessions}
                  activeSessionId={activeSession.id}
                  onResumeSession={(id) => {
                    setActiveSessionId(id);
                    setActiveNav('assistant');
                  }}
                  onDeleteSession={(id) => {
                    setSessions((prev) => {
                      const next = prev.filter((s) => s.id !== id);
                      if (next.length === 0) {
                        const fresh = createEmptySession();
                        setActiveSessionId(fresh.id);
                        return [fresh];
                      }
                      if (id === activeSessionId) {
                        setActiveSessionId(next[0].id);
                      }
                      return next;
                    });
                  }}
                  onStartNewChat={handleNewChat}
                />
              )}

              {activeNav === 'bookmarks' && (
                <BookmarksView
                  faqs={faqs}
                  bookmarkedFaqIds={bookmarkedFaqIds}
                  bookmarkedReplies={bookmarkedReplies}
                  onRemoveFaqBookmark={handleToggleFaqBookmark}
                  onRemoveReplyBookmark={(replyId) => {
                    const target = bookmarkedReplies.find((r) => r.id === replyId);
                    setBookmarkedReplies((prev) => prev.filter((r) => r.id !== replyId));
                    if (target) {
                      setSessions((prev) =>
                        prev.map((s) =>
                          s.id === target.sessionId
                            ? {
                                ...s,
                                messages: s.messages.map((m) =>
                                  m.id === target.messageId ? { ...m, bookmarked: false } : m
                                ),
                              }
                            : s
                        )
                      );
                    }
                  }}
                  onAskAi={handleQuickAsk}
                />
              )}

              {activeNav === 'admin' && (
                <AdminPanelView
                  faqs={faqs}
                  queryLogs={queryLogs}
                  indexStats={faqIndex.stats}
                  docIndexStats={docIndex.stats}
                  isDark={settings.theme === 'dark'}
                  onAddFaq={handleAddFaq}
                  onUpdateFaq={handleUpdateFaq}
                  onDeleteFaq={handleDeleteFaq}
                  onImportFaqs={handleImportFaqs}
                  onRebuildIndex={() => setIndexVersion((v) => v + 1)}
                  onDismissUnanswered={(logId) =>
                    setQueryLogs((prev) => prev.filter((l) => l.id !== logId))
                  }
                />
              )}

              {activeNav === 'settings' && (
                <SettingsView
                  settings={settings}
                  geminiStatus={geminiStatus}
                  faqIndex={faqIndex}
                  docIndex={docIndex}
                  onUpdateSettings={handleUpdateSettings}
                  onExportBackup={handleExportBackup}
                  onResetDemoData={() => setShowResetConfirm(true)}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* In-app Reset Demo Data Confirmation Dialog */}
      <AnimatePresence>
        {showResetConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowResetConfirm(false)}
              className="absolute inset-0 bg-[#060D21]/60"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.16 }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="reset-dialog-title"
              className="relative z-10 w-full max-w-md rounded-2xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-6 shadow-xl space-y-4"
            >
              <h2
                id="reset-dialog-title"
                className="text-lg font-semibold text-[#0B1633] dark:text-white"
              >
                Reset all demo data?
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                This restores the 50 demonstration FAQs, 2 sample policy documents, default settings (threshold 0.20), and initial analytics logs, and clears your saved chats and bookmarks.
              </p>
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  onClick={() => setShowResetConfirm(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 dark:border-[#24376E] text-sm font-medium text-[#0B1633] dark:text-white hover:bg-slate-50 dark:hover:bg-[#172855] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleResetDemoData}
                  className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium cursor-pointer"
                >
                  Reset Data
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

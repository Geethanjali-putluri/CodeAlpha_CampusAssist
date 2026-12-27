'use client';

import React, { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  FileText,
  Languages,
  Mic,
  MicOff,
  Plus,
  Send,
  ThumbsDown,
  ThumbsUp,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  AppSettings,
  ChatMessage,
  ChatSession,
  EngineMode,
  FeedbackValue,
  GeminiStatus,
  ResponseLanguage,
} from '@/src/types';
import { SUGGESTED_QUESTIONS } from '@/src/data/sampleFaqs';
import { CampusLogo } from '@/src/components/CampusLogo';

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface AssistantViewProps {
  session: ChatSession;
  settings: AppSettings;
  geminiStatus: GeminiStatus;
  isSending: boolean;
  activeLanguage: ResponseLanguage;
  activeEngineMode: EngineMode;
  onChangeLanguage: (lang: ResponseLanguage) => void;
  onChangeEngineMode: (mode: EngineMode) => void;
  onSendMessage: (text: string) => void;
  onNewChat: () => void;
  onToggleBookmark: (message: ChatMessage) => void;
  onFeedback: (messageId: string, feedback: FeedbackValue) => void;
}

export function AssistantView({
  session,
  settings,
  geminiStatus,
  isSending,
  activeLanguage,
  activeEngineMode,
  onChangeLanguage,
  onChangeEngineMode,
  onSendMessage,
  onNewChat,
  onToggleBookmark,
  onFeedback,
}: AssistantViewProps) {
  const [input, setInput] = useState('');
  const [expandedTech, setExpandedTech] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
  };

  useEffect(() => {
    const raf = requestAnimationFrame(() => scrollToBottom('smooth'));
    return () => cancelAnimationFrame(raf);
  }, [session.id, session.messages.length, isSending]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const handleSubmit = () => {
    const trimmed = input.trim();
    if (!trimmed || isSending) return;
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    onSendMessage(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(160, e.target.scrollHeight)}px`;
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleSpeak = (id: string, text: string, lang: ResponseLanguage = 'en') => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setVoiceNotice('Text-to-speech is not supported in this browser.');
      setTimeout(() => setVoiceNotice(null), 3000);
      return;
    }

    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const plainText = text
      .replace(/[*_`#>]/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
    const utterance = new SpeechSynthesisUtterance(plainText);
    utterance.lang = lang === 'te' ? 'te-IN' : 'en-US';
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  };

  const handleVoiceInput = () => {
    if (typeof window === 'undefined') return;
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognition;
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceNotice('Voice input requires a browser supporting Web Speech Recognition (e.g., Chrome or Edge).');
      setTimeout(() => setVoiceNotice(null), 4000);
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = activeLanguage === 'te' ? 'te-IN' : 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript;
        if (transcript) {
          setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
          setVoiceNotice(null);
        }
      };
      rec.onerror = (event) => {
        setIsListening(false);
        setVoiceNotice(
          event.error === 'not-allowed'
            ? 'Microphone access was blocked. Allow microphone permission to use voice input.'
            : 'Could not capture audio. Please try again.'
        );
        setTimeout(() => setVoiceNotice(null), 3500);
      };
      rec.onend = () => setIsListening(false);
      recognitionRef.current = rec;
      setIsListening(true);
      setVoiceNotice(
        activeLanguage === 'te'
          ? 'Listening in Telugu (te-IN)... speak clearly.'
          : 'Listening in English (en-US)... speak clearly.'
      );
      rec.start();
    } catch {
      setIsListening(false);
      setVoiceNotice('Unable to start microphone input in this browser context.');
      setTimeout(() => setVoiceNotice(null), 3500);
    }
  };

  const toggleTech = (id: string) => {
    setExpandedTech((prev) => {
      const current = prev[id] ?? settings.expandTechByDefault;
      const nextOpen = !current;
      const lastId = session.messages[session.messages.length - 1]?.id;
      if (nextOpen && id === lastId) {
        setTimeout(() => scrollToBottom('smooth'), 40);
      }
      return { ...prev, [id]: nextOpen };
    });
  };

  const firstUserMessage = session.messages.find((m) => m.role === 'user');
  const displayTitle = firstUserMessage
    ? firstUserMessage.content.replace(/\s+/g, ' ').trim().length > 64
      ? `${firstUserMessage.content.replace(/\s+/g, ' ').trim().slice(0, 64).replace(/\s+\S*$/, '')}…`
      : firstUserMessage.content.replace(/\s+/g, ' ').trim()
    : 'AI Campus Assistant';

  return (
    <div className="max-w-5xl w-full mx-auto flex-1 min-h-0 flex flex-col overflow-hidden">
      {/* Workspace Toolbar */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-slate-200 dark:border-[#1E2E5C]">
        <div className="min-w-0 flex-1">
          <h1
            title={firstUserMessage?.content || 'AI Campus Assistant'}
            className="text-lg font-semibold text-[#0B1633] dark:text-white truncate"
          >
            {displayTitle}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Threshold: {settings.similarityThreshold.toFixed(2)} · RAG: {settings.useDocumentRag ? 'On' : 'Off'} ·{' '}
            {geminiStatus.geminiConfigured && activeEngineMode === 'hybrid'
              ? 'Hybrid Gemini + Local NLP'
              : 'Local TF-IDF NLP Engine'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Language segmented control */}
          <div
            role="group"
            aria-label="Response language"
            className="inline-flex items-center gap-0.5 p-1 rounded-lg bg-slate-100 dark:bg-[#0D1A38] border border-slate-200 dark:border-[#1E2E5C]"
          >
            <Languages className="w-3.5 h-3.5 ml-1.5 mr-1 text-slate-500 dark:text-slate-400" />
            <button
              onClick={() => onChangeLanguage('en')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activeLanguage === 'en'
                  ? 'bg-white dark:bg-[#1D3166] text-[#0B1633] dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1633] dark:hover:text-white'
              }`}
            >
              English
            </button>
            <button
              onClick={() => onChangeLanguage('te')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activeLanguage === 'te'
                  ? 'bg-white dark:bg-[#1D3166] text-[#0B1633] dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1633] dark:hover:text-white'
              }`}
            >
              తెలుగు
            </button>
          </div>

          {/* Engine mode segmented control */}
          <div
            role="group"
            aria-label="Processing mode"
            className="inline-flex items-center gap-0.5 p-1 rounded-lg bg-slate-100 dark:bg-[#0D1A38] border border-slate-200 dark:border-[#1E2E5C]"
          >
            <button
              onClick={() => onChangeEngineMode('hybrid')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activeEngineMode === 'hybrid'
                  ? 'bg-white dark:bg-[#1D3166] text-[#0B1633] dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1633] dark:hover:text-white'
              }`}
            >
              Hybrid AI
            </button>
            <button
              onClick={() => onChangeEngineMode('local')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activeEngineMode === 'local'
                  ? 'bg-white dark:bg-[#1D3166] text-[#0B1633] dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1633] dark:hover:text-white'
              }`}
            >
              Local NLP
            </button>
          </div>

          <button
            onClick={onNewChat}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] text-xs font-medium text-[#0B1633] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-[#14254E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            New Chat
          </button>
        </div>
      </div>

      {/* Messages Viewport */}
      <div
        ref={scrollContainerRef}
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain pt-5 pb-10 space-y-5 pr-2"
      >
        {session.messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-8 px-4">
            <CampusLogo size={52} className="mb-4" />
            <h2 className="text-xl font-semibold text-[#0B1633] dark:text-white">
              How can I help with campus questions today?
            </h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-lg leading-relaxed">
              Every reply runs the local TF-IDF cosine similarity matcher against 50 sample FAQs and your Document Library, optionally enhanced by Gemini for natural follow-up context and Telugu explanations.
            </p>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-2xl w-full">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  onClick={() => onSendMessage(q)}
                  className="text-left px-4 py-3 rounded-xl border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] hover:border-[#2563EB]/60 dark:hover:border-[#9A8DFB]/60 text-sm text-[#0B1633] dark:text-slate-200 transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          session.messages.map((msg) => {
            const isUser = msg.role === 'user';
            const techOpen = expandedTech[msg.id] ?? settings.expandTechByDefault;

            if (isUser) {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[85%] sm:max-w-[75%] rounded-2xl rounded-br-sm bg-[#0B1633] dark:bg-[#2563EB] text-white px-4 py-3 text-sm leading-relaxed">
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                    <p className="mt-1.5 text-[11px] text-slate-300 dark:text-blue-100 tabular-nums text-right">
                      {new Date(msg.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
              );
            }

            return (
              <div key={msg.id} className="flex items-start gap-3">
                <div className="shrink-0 mt-0.5">
                  <CampusLogo size={30} />
                </div>
                <div className="flex-1 min-w-0 max-w-[90%]">
                  <div className="rounded-2xl rounded-tl-sm border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] p-4 sm:p-5 text-sm leading-relaxed text-[#0B1633] dark:text-slate-100">
                    {/* Processing method metadata line */}
                    {msg.technical && (
                      <div className="mb-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-medium text-[#2563EB] dark:text-[#93C5FD]">
                          {msg.technical.processingMethod}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          Match score: {msg.technical.cosineScore.toFixed(3)}
                        </span>
                        {msg.technical.citedDocuments.length > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1">
                              <FileText className="w-3 h-3" />
                              {msg.technical.citedDocuments.map((d) => d.docName).filter((v, i, a) => a.indexOf(v) === i).join(', ')}
                            </span>
                          </>
                        )}
                      </div>
                    )}

                    {/* Inline note when Hybrid AI falls back or times out */}
                    {msg.technical?.geminiFallbackReason && !msg.technical.geminiUsed && (
                      <p className="mb-3 text-xs text-amber-700 dark:text-amber-300 bg-amber-50/80 dark:bg-amber-950/35 border border-amber-200/70 dark:border-amber-800/50 rounded-lg px-3 py-1.5">
                        {msg.technical.geminiFallbackReason}
                      </p>
                    )}

                    {/* Safe Markdown output */}
                    <div className="campus-markdown">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          a: ({ href, children }) => {
                            const safeHref =
                              typeof href === 'string' && /^(https?:|mailto:|#)/i.test(href)
                                ? href
                                : '#';
                            return (
                              <a
                                href={safeHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#2563EB] dark:text-[#93C5FD] underline"
                              >
                                {children}
                              </a>
                            );
                          },
                        }}
                      >
                        {msg.content}
                      </ReactMarkdown>
                    </div>

                    {/* Clickable top-3 closest FAQ chips when below threshold */}
                    {msg.suggestedFollowUps && msg.suggestedFollowUps.length > 0 && (
                      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-[#1A2952]">
                        <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">
                          {msg.isFallback
                            ? 'Closest matching FAQs you can try:'
                            : 'Related questions:'}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {msg.suggestedFollowUps.map((sug) => (
                            <button
                              key={sug.id}
                              onClick={() => onSendMessage(sug.question)}
                              className="text-left px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#24376E] bg-[#F5F7FC] dark:bg-[#13224A] hover:border-[#2563EB] dark:hover:border-[#9A8DFB] text-xs font-medium text-[#0B1633] dark:text-slate-100 transition-colors cursor-pointer"
                            >
                              {sug.question}{' '}
                              <span className="font-mono text-slate-400 tabular-nums">
                                ({sug.score.toFixed(2)})
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Message action bar */}
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-[#1A2952] flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleCopy(msg.id, msg.content)}
                          title="Copy reply"
                          className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md text-xs text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#172855] hover:text-[#0B1633] dark:hover:text-white transition-colors cursor-pointer"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>

                        <button
                          onClick={() => onToggleBookmark(msg)}
                          title="Bookmark reply"
                          className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-md text-xs transition-colors cursor-pointer ${
                            msg.bookmarked
                              ? 'text-[#7C6CF6] bg-[#F5F3FF] dark:bg-[#231D4E]'
                              : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#172855] hover:text-[#0B1633] dark:hover:text-white'
                          }`}
                        >
                          <Bookmark
                            className={`w-3.5 h-3.5 ${msg.bookmarked ? 'fill-current' : ''}`}
                          />
                          <span>{msg.bookmarked ? 'Saved' : 'Bookmark'}</span>
                        </button>

                        <button
                          onClick={() => handleSpeak(msg.id, msg.content, msg.language ?? 'en')}
                          title={speakingId === msg.id ? 'Stop reading' : 'Read aloud'}
                          className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-md text-xs transition-colors cursor-pointer ${
                            speakingId === msg.id
                              ? 'text-[#2563EB] bg-[#EFF4FF] dark:bg-[#172855]'
                              : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#172855] hover:text-[#0B1633] dark:hover:text-white'
                          }`}
                        >
                          {speakingId === msg.id ? (
                            <>
                              <VolumeX className="w-3.5 h-3.5" />
                              <span>Stop</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3.5 h-3.5" />
                              <span>Listen</span>
                            </>
                          )}
                        </button>

                        <div className="h-4 w-px bg-slate-200 dark:bg-[#1E2E5C] mx-1" aria-hidden="true" />

                        <button
                          onClick={() =>
                            onFeedback(msg.id, msg.feedback === 'up' ? null : 'up')
                          }
                          aria-label="Helpful answer"
                          className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                            msg.feedback === 'up'
                              ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50'
                              : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#172855]'
                          }`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() =>
                            onFeedback(msg.id, msg.feedback === 'down' ? null : 'down')
                          }
                          aria-label="Not helpful"
                          className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                            msg.feedback === 'down'
                              ? 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50'
                              : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#172855]'
                          }`}
                        >
                          <ThumbsDown className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {msg.technical && (
                        <button
                          onClick={() => toggleTech(msg.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#172855] transition-colors cursor-pointer"
                        >
                          <span>Technical Details</span>
                          {techOpen ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}
                    </div>

                    {/* Expandable Technical Details Panel */}
                    {msg.technical && techOpen && (
                      <div className="mt-3 rounded-xl bg-[#F4F6FC] dark:bg-[#081229] border border-slate-200 dark:border-[#1E2E5C] p-3.5 text-xs space-y-2.5">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <p className="text-slate-500 dark:text-slate-400">Processing Method</p>
                            <p className="mt-0.5 font-medium text-[#0B1633] dark:text-white">
                              {msg.technical.processingMethod}
                            </p>
                          </div>
                          <div>
                            <p className="text-slate-500 dark:text-slate-400">
                              Cosine Similarity (match score, not guaranteed accuracy)
                            </p>
                            <p className="mt-0.5 font-mono font-semibold text-[#2563EB] dark:text-[#93C5FD] tabular-nums">
                              {msg.technical.cosineScore.toFixed(3)}{' '}
                              <span className="font-normal text-slate-500 dark:text-slate-400">
                                (threshold {msg.technical.thresholdUsed.toFixed(2)})
                              </span>
                            </p>
                          </div>
                          <div>
                            <p className="text-slate-500 dark:text-slate-400">Pipeline Time</p>
                            <p className="mt-0.5 font-mono text-[#0B1633] dark:text-white tabular-nums">
                              {msg.technical.latencyMs} ms · {msg.technical.language === 'te' ? 'Telugu' : 'English'}
                            </p>
                          </div>
                        </div>

                        <div>
                          <p className="text-slate-500 dark:text-slate-400 mb-1">
                            Cleaned & Stemmed Tokens
                          </p>
                          <p className="font-mono text-[11px] text-[#0B1633] dark:text-slate-200 break-words">
                            {msg.technical.cleanedTokens.length > 0
                              ? msg.technical.cleanedTokens.join(', ')
                              : 'No content tokens after stop-word removal.'}
                          </p>
                          {msg.technical.removedStopWords.length > 0 && (
                            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                              Removed stop-words: {msg.technical.removedStopWords.join(', ')}
                            </p>
                          )}
                        </div>

                        <div className="pt-2 border-t border-slate-200/80 dark:border-[#1E2E5C]">
                          <p className="text-slate-500 dark:text-slate-400">Matched FAQ</p>
                          {msg.technical.matchedFaqId ? (
                            <p className="mt-0.5 text-[#0B1633] dark:text-slate-100">
                              <span className="font-mono font-semibold">{msg.technical.matchedFaqId}</span>
                              {' · '}
                              {msg.technical.matchedFaqQuestion}
                            </p>
                          ) : (
                            <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                              None met the similarity threshold.
                            </p>
                          )}
                        </div>

                        {msg.technical.citedDocuments.length > 0 && (
                          <div className="pt-2 border-t border-slate-200/80 dark:border-[#1E2E5C]">
                            <p className="text-slate-500 dark:text-slate-400 mb-1">
                              Retrieved Document Chunks
                            </p>
                            <ul className="space-y-1.5">
                              {msg.technical.citedDocuments.map((doc, idx) => (
                                <li
                                  key={`${doc.docName}-${doc.chunkIndex}-${idx}`}
                                  className="text-slate-700 dark:text-slate-200"
                                >
                                  <span className="font-mono font-medium">{doc.docName}</span>
                                  {' · '}Chunk #{doc.chunkIndex}
                                  {' · '}
                                  <span className="font-mono tabular-nums">
                                    score {doc.score.toFixed(3)}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {msg.technical.geminiFallbackReason && (
                          <p className="text-[11px] text-amber-700 dark:text-amber-300 pt-1">
                            Note: {msg.technical.geminiFallbackReason}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}

        {/* Typing indicator */}
        {isSending && (
          <div className="flex items-start gap-3">
            <CampusLogo size={30} className="shrink-0 mt-0.5" />
            <div className="rounded-2xl rounded-tl-sm border border-slate-200 dark:border-[#1E2E5C] bg-white dark:bg-[#0D1A38] px-4 py-3 text-sm text-slate-500 dark:text-slate-400 inline-flex items-center gap-2">
              <span className="inline-flex gap-1" aria-hidden="true">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] animate-bounce [animation-delay:-0.2s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#7C6CF6] animate-bounce [animation-delay:-0.1s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] animate-bounce" />
              </span>
              <span>Searching FAQs & documents…</span>
            </div>
          </div>
        )}
        <div className="h-2 shrink-0" aria-hidden="true" />
      </div>

      {/* Composer */}
      <div className="shrink-0 pt-3 pb-1 border-t border-slate-200 dark:border-[#1E2E5C] bg-[#F6F8FC] dark:bg-[#070E20]">
        {voiceNotice && (
          <p className="mb-2 text-xs text-[#2563EB] dark:text-[#93C5FD]">{voiceNotice}</p>
        )}
        <div className="flex items-end gap-2 rounded-2xl border border-slate-300 dark:border-[#24376E] bg-white dark:bg-[#0D1A38] p-2 focus-within:border-[#2563EB] dark:focus-within:border-[#9A8DFB] transition-colors">
          <button
            type="button"
            onClick={handleVoiceInput}
            title={isListening ? 'Stop voice input' : 'Speak your question'}
            aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
            className={`min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl transition-colors cursor-pointer shrink-0 ${
              isListening
                ? 'bg-rose-600 text-white'
                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#172855] hover:text-[#0B1633] dark:hover:text-white'
            }`}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            placeholder={
              activeLanguage === 'te'
                ? 'మీ క్యాంపస్ ప్రశ్నను టైప్ చేయండి (Enter to send)...'
                : 'Ask about admissions, exams, hostel rules, or uploaded documents... (Enter to send, Shift+Enter for new line)'
            }
            className="flex-1 resize-none bg-transparent py-2 px-1 text-sm text-[#0B1633] dark:text-white placeholder:text-slate-400 focus:outline-none max-h-[160px]"
          />

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!input.trim() || isSending}
            aria-label="Send message"
            className="min-h-[40px] px-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-slate-300 dark:disabled:bg-[#1A2952] text-white text-sm font-medium transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </div>
        <p className="mt-1.5 text-[11px] text-slate-400 dark:text-slate-500 text-center">
          Demonstration campus dataset · Verify critical deadlines or fees with your official university office.
        </p>
      </div>
    </div>
  );
}

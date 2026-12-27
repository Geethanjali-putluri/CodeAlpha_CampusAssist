import type {
  AppSettings,
  BookmarkedReply,
  ChatSession,
  FaqItem,
  LibraryDocument,
  QueryLogEntry,
} from '@/src/types';
import {
  SAMPLE_DOCUMENTS_RAW,
  SAMPLE_FAQS,
  createSeedQueryLogs,
} from '@/src/data/sampleFaqs';
import { chunkDocument } from '@/src/utils/nlpEngine';

export const STORAGE_KEYS = {
  faqs: 'campusassist_faqs_v1',
  documents: 'campusassist_documents_v1',
  sessions: 'campusassist_sessions_v1',
  bookmarkedFaqIds: 'campusassist_bookmarked_faqs_v1',
  bookmarkedReplies: 'campusassist_bookmarked_replies_v1',
  queryLogs: 'campusassist_query_logs_v1',
  settings: 'campusassist_settings_v1',
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  similarityThreshold: 0.2,
  defaultLanguage: 'en',
  engineMode: 'hybrid',
  useDocumentRag: true,
  chunkSize: 480,
  expandTechByDefault: false,
  theme: 'light',
};

export function createSeedDocuments(chunkSize = 480): LibraryDocument[] {
  return SAMPLE_DOCUMENTS_RAW.map((raw) => ({
    id: raw.id,
    name: raw.name,
    fileType: raw.fileType,
    sizeBytes: new Blob([raw.content]).size,
    content: raw.content,
    chunks: chunkDocument(raw.id, raw.name, raw.content, chunkSize, 80),
    uploadedAt: raw.uploadedAt,
    isDemo: true,
  }));
}

export function safeLoad<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function safeSave<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export interface PersistedState {
  faqs: FaqItem[];
  documents: LibraryDocument[];
  sessions: ChatSession[];
  bookmarkedFaqIds: string[];
  bookmarkedReplies: BookmarkedReply[];
  queryLogs: QueryLogEntry[];
  settings: AppSettings;
}

export function loadAllState(): PersistedState {
  const settings = {
    ...DEFAULT_SETTINGS,
    ...safeLoad<Partial<AppSettings>>(STORAGE_KEYS.settings, {}),
  };

  const faqs = safeLoad<FaqItem[]>(STORAGE_KEYS.faqs, SAMPLE_FAQS);
  const documents = safeLoad<LibraryDocument[]>(
    STORAGE_KEYS.documents,
    createSeedDocuments(settings.chunkSize)
  );
  const sessions = safeLoad<ChatSession[]>(STORAGE_KEYS.sessions, []);
  const bookmarkedFaqIds = safeLoad<string[]>(STORAGE_KEYS.bookmarkedFaqIds, ['ACA-001', 'INT-002']);
  const bookmarkedReplies = safeLoad<BookmarkedReply[]>(STORAGE_KEYS.bookmarkedReplies, []);
  const queryLogs = safeLoad<QueryLogEntry[]>(STORAGE_KEYS.queryLogs, createSeedQueryLogs());

  return {
    faqs: Array.isArray(faqs) && faqs.length > 0 ? faqs : SAMPLE_FAQS,
    documents: Array.isArray(documents) ? documents : createSeedDocuments(settings.chunkSize),
    sessions: Array.isArray(sessions) ? sessions : [],
    bookmarkedFaqIds: Array.isArray(bookmarkedFaqIds) ? bookmarkedFaqIds : [],
    bookmarkedReplies: Array.isArray(bookmarkedReplies) ? bookmarkedReplies : [],
    queryLogs: Array.isArray(queryLogs) ? queryLogs : createSeedQueryLogs(),
    settings,
  };
}

export function clearAndSeedDemoState(): PersistedState {
  const seeded: PersistedState = {
    faqs: SAMPLE_FAQS,
    documents: createSeedDocuments(DEFAULT_SETTINGS.chunkSize),
    sessions: [],
    bookmarkedFaqIds: ['ACA-001', 'INT-002'],
    bookmarkedReplies: [],
    queryLogs: createSeedQueryLogs(),
    settings: { ...DEFAULT_SETTINGS },
  };
  safeSave(STORAGE_KEYS.faqs, seeded.faqs);
  safeSave(STORAGE_KEYS.documents, seeded.documents);
  safeSave(STORAGE_KEYS.sessions, seeded.sessions);
  safeSave(STORAGE_KEYS.bookmarkedFaqIds, seeded.bookmarkedFaqIds);
  safeSave(STORAGE_KEYS.bookmarkedReplies, seeded.bookmarkedReplies);
  safeSave(STORAGE_KEYS.queryLogs, seeded.queryLogs);
  safeSave(STORAGE_KEYS.settings, seeded.settings);
  return seeded;
}

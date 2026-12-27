export const FAQ_CATEGORIES = [
  'Admissions',
  'Academics',
  'Examination Rules',
  'Scholarships',
  'Placements',
  'Hostel',
  'Fees',
  'Campus Facilities',
  'Internships',
  'Student Services',
] as const;

export type FaqCategory = (typeof FAQ_CATEGORIES)[number];

export type NavSection =
  | 'dashboard'
  | 'assistant'
  | 'faqs'
  | 'documents'
  | 'history'
  | 'bookmarks'
  | 'admin'
  | 'settings';

export type ProcessingMethod =
  | 'NLP FAQ Match'
  | 'Document Retrieval'
  | 'Hybrid Gemini'
  | 'Below Threshold Fallback';

export type ResponseLanguage = 'en' | 'te';

export type EngineMode = 'hybrid' | 'local';

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: FaqCategory;
  keywords: string[];
  isDemo?: boolean;
  updatedAt?: string;
}

export interface DocumentChunk {
  id: string;
  docId: string;
  docName: string;
  index: number;
  text: string;
  tokenCount: number;
}

export interface LibraryDocument {
  id: string;
  name: string;
  fileType: 'txt' | 'md' | 'paste';
  sizeBytes: number;
  content: string;
  chunks: DocumentChunk[];
  uploadedAt: string;
  isDemo?: boolean;
}

export interface RankedFaqMatch {
  faq: FaqItem;
  score: number;
  matchedTerms: string[];
}

export interface RankedChunkMatch {
  chunk: DocumentChunk;
  score: number;
  matchedTerms: string[];
}

export interface TechnicalDetails {
  rawQuery: string;
  cleanedTokens: string[];
  rawTokens: string[];
  removedStopWords: string[];
  matchedFaqId: string | null;
  matchedFaqQuestion: string | null;
  matchedCategory: FaqCategory | null;
  citedDocuments: Array<{
    docName: string;
    chunkIndex: number;
    score: number;
    excerpt: string;
  }>;
  cosineScore: number;
  thresholdUsed: number;
  processingMethod: ProcessingMethod;
  language: ResponseLanguage;
  fallbackSuggestions: Array<{
    id: string;
    question: string;
    category: FaqCategory;
    score: number;
  }>;
  geminiUsed: boolean;
  geminiFallbackReason?: string;
  latencyMs: number;
}

export type FeedbackValue = 'up' | 'down' | null;

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  language?: ResponseLanguage;
  bookmarked?: boolean;
  feedback?: FeedbackValue;
  technical?: TechnicalDetails;
  suggestedFollowUps?: Array<{
    id: string;
    question: string;
    category: FaqCategory;
    score: number;
  }>;
  isFallback?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface QueryLogEntry {
  id: string;
  query: string;
  category: FaqCategory | 'Unmatched' | 'Document';
  answered: boolean;
  processingMethod: ProcessingMethod;
  cosineScore: number;
  threshold: number;
  cleanedTokens: string[];
  matchedFaqId: string | null;
  citedDocName: string | null;
  feedback: FeedbackValue;
  language: ResponseLanguage;
  timestamp: string;
  messageId?: string;
  sessionId?: string;
}

export interface BookmarkedReply {
  id: string;
  messageId: string;
  sessionId: string;
  question: string;
  answer: string;
  processingMethod: ProcessingMethod;
  matchedFaqId: string | null;
  category: FaqCategory | null;
  cosineScore: number;
  savedAt: string;
}

export interface AppSettings {
  similarityThreshold: number;
  defaultLanguage: ResponseLanguage;
  engineMode: EngineMode;
  useDocumentRag: boolean;
  chunkSize: number;
  expandTechByDefault: boolean;
  theme: 'light' | 'dark';
}

export interface IndexStats {
  vocabSize: number;
  docCount: number;
  avgTokensPerDoc: number;
  buildTimeMs: number;
  rebuiltAt: string;
}

export interface GeminiStatus {
  geminiConfigured: boolean;
  model: string;
  checked: boolean;
}

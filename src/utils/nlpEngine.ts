import type {
  DocumentChunk,
  FaqItem,
  IndexStats,
  LibraryDocument,
  RankedChunkMatch,
  RankedFaqMatch,
} from '@/src/types';

export const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'if', 'then', 'else', 'when', 'at', 'by',
  'for', 'with', 'about', 'against', 'between', 'into', 'through', 'during',
  'before', 'after', 'above', 'below', 'to', 'from', 'up', 'down', 'in', 'out',
  'on', 'off', 'over', 'under', 'again', 'further', 'once', 'here', 'there',
  'where', 'why', 'how', 'all', 'any', 'both', 'each', 'few', 'more', 'most',
  'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same', 'so',
  'than', 'too', 'very', 's', 't', 'can', 'will', 'just', 'don', 'should',
  'now', 'is', 'am', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has',
  'had', 'having', 'do', 'does', 'did', 'doing', 'would', 'could', 'ought',
  'i', 'me', 'my', 'myself', 'we', 'our', 'ours', 'ourselves', 'you', 'your',
  'yours', 'yourself', 'yourselves', 'he', 'him', 'his', 'himself', 'she',
  'her', 'hers', 'herself', 'it', 'its', 'itself', 'they', 'them', 'their',
  'theirs', 'themselves', 'what', 'which', 'who', 'whom', 'this', 'that',
  'these', 'those', 'of', 'as', 'may', 'might', 'shall', 'must', 'also',
  'please', 'tell', 'give', 'get', 'got', 'know', 'like', 'need', 'want',
  'say', 'one', 'two', 'many', 'much', 'per', 'via',
]);

// Light Porter-inspired English stemmer for fast, deterministic in-browser NLP
export function stemWord(word: string): string {
  if (word.length <= 3) return word;
  // Preserve common campus acronyms / domain tokens
  if (/^(noc|lor|gpa|cgpa|sgpa|ecet|nri|ews|icc|coe|wifi|pdf|upi|neft|btech|rag|ai)$/.test(word)) {
    return word;
  }

  let w = word;

  // Step 1: Plurals & -ing / -ed
  if (w.endsWith('ies') && w.length > 4) {
    w = w.slice(0, -3) + 'y';
  } else if (w.endsWith('es') && w.length > 4 && /(s|x|z|ch|sh)es$/.test(w)) {
    w = w.slice(0, -2);
  } else if (w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us') && w.length > 3) {
    w = w.slice(0, -1);
  }

  if (w.endsWith('ing') && w.length > 5) {
    w = w.slice(0, -3);
    if (/(.)\1$/.test(w) && !/(ll|ss|zz)$/.test(w)) {
      w = w.slice(0, -1);
    }
  } else if (w.endsWith('ed') && w.length > 4) {
    w = w.slice(0, -2);
    if (/(.)\1$/.test(w) && !/(ll|ss|zz)$/.test(w)) {
      w = w.slice(0, -1);
    }
  }

  // Step 2: Common derivational suffixes
  const suffixRules: Array<[string, string, number]> = [
    ['ational', 'ate', 4],
    ['ization', 'ize', 4],
    ['ication', 'y', 4],
    ['fulness', 'ful', 4],
    ['iveness', 'ive', 4],
    ['ousness', 'ous', 4],
    ['ibility', 'ible', 4],
    ['ability', 'able', 4],
    ['ation', 'ate', 3],
    ['ition', 'it', 3],
    ['ement', '', 4],
    ['ment', '', 4],
    ['ness', '', 4],
    ['ance', '', 4],
    ['ence', '', 4],
    ['ible', '', 4],
    ['able', '', 4],
    ['tion', 't', 3],
    ['sion', 's', 3],
    ['ator', 'ate', 4],
    ['izer', 'ize', 4],
    ['ally', '', 4],
    ['ity', '', 4],
    ['ous', '', 4],
    ['ive', '', 4],
    ['ize', '', 4],
    ['ist', '', 4],
    ['ism', '', 4],
    ['ly', '', 4],
    ['er', '', 4],
  ];

  for (const [suffix, replacement, minBase] of suffixRules) {
    if (w.endsWith(suffix) && w.length - suffix.length >= minBase) {
      w = w.slice(0, -suffix.length) + replacement;
      break;
    }
  }

  // Trim trailing silent e on longer stems so "schedule"/"scheduled"/"scheduling" align
  if (w.endsWith('e') && w.length > 4 && !/[aeiou]e$/.test(w)) {
    w = w.slice(0, -1);
  }

  return w;
}

export interface PreprocessResult {
  lowercase: string;
  cleaned: string;
  rawTokens: string[];
  removedStopWords: string[];
  cleanedTokens: string[];
}

export function preprocessText(input: string): PreprocessResult {
  const lowercase = input.toLowerCase();
  // Normalize common hyphenated campus terms before stripping punctuation
  const normalized = lowercase
    .replace(/wi-fi/g, 'wifi')
    .replace(/b\.tech/g, 'btech')
    .replace(/t&p/g, 'training placement')
    .replace(/off-campus/g, 'off campus')
    .replace(/anti-ragging/g, 'anti ragging')
    .replace(/mid-semester/g, 'mid semester')
    .replace(/end-semester/g, 'end semester')
    .replace(/non-ac/g, 'non ac')
    .replace(/no-dues/g, 'no dues')
    .replace(/add\/drop/g, 'add drop');

  // Remove punctuation while preserving alphanumeric & Telugu/Unicode word chars
  const cleaned = normalized
    .replace(/[^a-z0-9\s\u0C00-\u0C7F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const rawTokens = cleaned ? cleaned.split(' ').filter((t) => t.length > 1 || /^\d+$/.test(t)) : [];
  const removedStopWords: string[] = [];
  const cleanedTokens: string[] = [];

  for (const token of rawTokens) {
    if (STOP_WORDS.has(token)) {
      removedStopWords.push(token);
      continue;
    }
    const stemmed = stemWord(token);
    if (stemmed.length > 1 || /^\d+$/.test(stemmed)) {
      cleanedTokens.push(stemmed);
    }
  }

  return {
    lowercase,
    cleaned,
    rawTokens,
    removedStopWords,
    cleanedTokens,
  };
}

type SparseVector = Map<string, number>;

interface IndexedDoc<T> {
  item: T;
  vector: SparseVector;
  tokenSet: Set<string>;
  tokenCount: number;
}

export class TfidfIndex<T> {
  private idf: Map<string, number> = new Map();
  private docs: IndexedDoc<T>[] = [];
  public stats: IndexStats = {
    vocabSize: 0,
    docCount: 0,
    avgTokensPerDoc: 0,
    buildTimeMs: 0,
    rebuiltAt: new Date().toISOString(),
  };

  build(items: T[], getText: (item: T) => string): IndexStats {
    const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
    this.idf.clear();
    this.docs = [];

    const docTokenLists: string[][] = [];
    const dfCounts: Map<string, number> = new Map();
    let totalTokens = 0;

    for (const item of items) {
      const { cleanedTokens } = preprocessText(getText(item));
      docTokenLists.push(cleanedTokens);
      totalTokens += cleanedTokens.length;

      const uniqueTerms = new Set(cleanedTokens);
      uniqueTerms.forEach((term) => {
        dfCounts.set(term, (dfCounts.get(term) ?? 0) + 1);
      });
    }

    const n = items.length;
    dfCounts.forEach((df, term) => {
      // Smooth IDF formula: ln((N + 1) / (df + 1)) + 1
      this.idf.set(term, Math.log((n + 1) / (df + 1)) + 1);
    });

    for (let i = 0; i < n; i++) {
      const tokens = docTokenLists[i];
      const vector = this.vectorizeTokens(tokens);
      this.docs.push({
        item: items[i],
        vector,
        tokenSet: new Set(tokens),
        tokenCount: tokens.length,
      });
    }

    const end = typeof performance !== 'undefined' ? performance.now() : Date.now();
    this.stats = {
      vocabSize: this.idf.size,
      docCount: n,
      avgTokensPerDoc: n > 0 ? Math.round((totalTokens / n) * 10) / 10 : 0,
      buildTimeMs: Math.max(0.1, Math.round((end - start) * 100) / 100),
      rebuiltAt: new Date().toISOString(),
    };

    return this.stats;
  }

  private vectorizeTokens(tokens: string[]): SparseVector {
    const tfCounts: Map<string, number> = new Map();
    for (const token of tokens) {
      tfCounts.set(token, (tfCounts.get(token) ?? 0) + 1);
    }

    const vec: SparseVector = new Map();
    let normSq = 0;

    tfCounts.forEach((count, term) => {
      const idfVal = this.idf.get(term);
      if (idfVal === undefined) return;
      // Sublinear TF scaling: 1 + ln(tf)
      const weight = (1 + Math.log(count)) * idfVal;
      vec.set(term, weight);
      normSq += weight * weight;
    });

    const norm = Math.sqrt(normSq);
    if (norm > 0) {
      vec.forEach((val, key) => {
        vec.set(key, val / norm);
      });
    }

    return vec;
  }

  private cosineSimilarity(vecA: SparseVector, vecB: SparseVector): number {
    if (vecA.size === 0 || vecB.size === 0) return 0;
    let dot = 0;
    const [smaller, larger] = vecA.size <= vecB.size ? [vecA, vecB] : [vecB, vecA];
    smaller.forEach((weight, term) => {
      const other = larger.get(term);
      if (other !== undefined) {
        dot += weight * other;
      }
    });
    // Both vectors are already L2-normalized, so dot product = cosine similarity
    return Math.min(1, Math.max(0, dot));
  }

  search(query: string, topK = 5): Array<{ item: T; score: number; matchedTerms: string[] }> {
    const { cleanedTokens } = preprocessText(query);
    if (cleanedTokens.length === 0) return [];

    const queryVec = this.vectorizeTokens(cleanedTokens);
    const queryTermSet = new Set(cleanedTokens);

    const results: Array<{ item: T; score: number; matchedTerms: string[] }> = [];
    for (const doc of this.docs) {
      const score = this.cosineSimilarity(queryVec, doc.vector);
      if (score > 0) {
        const matchedTerms: string[] = [];
        queryTermSet.forEach((t) => {
          if (doc.tokenSet.has(t)) matchedTerms.push(t);
        });
        results.push({ item: doc.item, score, matchedTerms });
      }
    }

    results.sort((a, b) => b.score - a.score);
    return results.slice(0, topK);
  }
}

export function buildFaqIndex(faqs: FaqItem[]): TfidfIndex<FaqItem> {
  const index = new TfidfIndex<FaqItem>();
  // Weight question & keywords more strongly by repeating them in the indexed document string
  index.build(faqs, (faq) => {
    const keywordsText = faq.keywords.join(' ');
    return `${faq.question} ${faq.question} ${keywordsText} ${keywordsText} ${faq.category} ${faq.answer}`;
  });
  return index;
}

export function matchFaqs(
  query: string,
  index: TfidfIndex<FaqItem>,
  topK = 5
): {
  preprocess: PreprocessResult;
  matches: RankedFaqMatch[];
} {
  const preprocess = preprocessText(query);
  const rawResults = index.search(query, topK);
  return {
    preprocess,
    matches: rawResults.map((r) => ({
      faq: r.item,
      score: Math.round(r.score * 1000) / 1000,
      matchedTerms: r.matchedTerms,
    })),
  };
}

export function getRelatedFaqs(
  targetFaq: FaqItem,
  index: TfidfIndex<FaqItem>,
  limit = 3
): RankedFaqMatch[] {
  const raw = index.search(`${targetFaq.question} ${targetFaq.keywords.join(' ')}`, limit + 3);
  return raw
    .filter((r) => r.item.id !== targetFaq.id)
    .slice(0, limit)
    .map((r) => ({
      faq: r.item,
      score: Math.round(r.score * 1000) / 1000,
      matchedTerms: r.matchedTerms,
    }));
}

export function chunkDocument(
  docId: string,
  docName: string,
  content: string,
  chunkSize = 480,
  overlap = 80
): DocumentChunk[] {
  const normalized = content.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];

  const paragraphs = normalized.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const chunks: DocumentChunk[] = [];
  let buffer = '';
  let idx = 0;

  const pushChunk = (text: string) => {
    const cleanText = text.trim();
    if (!cleanText) return;
    const { cleanedTokens } = preprocessText(cleanText);
    chunks.push({
      id: `${docId}-C${idx + 1}`,
      docId,
      docName,
      index: idx + 1,
      text: cleanText,
      tokenCount: cleanedTokens.length,
    });
    idx++;
  };

  for (const para of paragraphs) {
    if ((buffer + '\n\n' + para).length <= chunkSize) {
      buffer = buffer ? `${buffer}\n\n${para}` : para;
    } else {
      if (buffer) {
        pushChunk(buffer);
        // Carry trailing overlap words into next chunk
        const tail = buffer.slice(Math.max(0, buffer.length - overlap)).trim();
        buffer = tail ? `${tail} ${para}` : para;
      } else {
        buffer = para;
      }

      // If single paragraph exceeds chunkSize, slice it with overlap
      while (buffer.length > chunkSize * 1.25) {
        const splitAt = buffer.lastIndexOf(' ', chunkSize);
        const cut = splitAt > chunkSize * 0.5 ? splitAt : chunkSize;
        pushChunk(buffer.slice(0, cut));
        const nextStart = Math.max(0, cut - overlap);
        buffer = buffer.slice(nextStart).trim();
      }
    }
  }

  if (buffer) {
    pushChunk(buffer);
  }

  return chunks;
}

export function buildDocumentIndex(documents: LibraryDocument[]): TfidfIndex<DocumentChunk> {
  const allChunks = documents.flatMap((d) => d.chunks);
  const index = new TfidfIndex<DocumentChunk>();
  index.build(allChunks, (chunk) => `${chunk.docName} ${chunk.text}`);
  return index;
}

export function matchDocumentChunks(
  query: string,
  index: TfidfIndex<DocumentChunk>,
  topK = 3
): RankedChunkMatch[] {
  const raw = index.search(query, topK);
  return raw.map((r) => ({
    chunk: r.item,
    score: Math.round(r.score * 1000) / 1000,
    matchedTerms: r.matchedTerms,
  }));
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

// Safe CSV serializer with formula-injection protection
export function escapeCsvCell(value: string): string {
  const str = String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function faqsToCsv(faqs: FaqItem[]): string {
  const header = 'id,category,question,answer,keywords';
  const rows = faqs.map((f) =>
    [
      escapeCsvCell(f.id),
      escapeCsvCell(f.category),
      escapeCsvCell(f.question),
      escapeCsvCell(f.answer),
      escapeCsvCell(f.keywords.join('; ')),
    ].join(',')
  );
  return [header, ...rows].join('\n');
}

export function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    const next = csvText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentField += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentField += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        currentRow.push(currentField.trim());
        currentField = '';
      } else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && next === '\n') i++;
        currentRow.push(currentField.trim());
        if (currentRow.some((cell) => cell.length > 0)) {
          rows.push(currentRow);
        }
        currentRow = [];
        currentField = '';
      } else {
        currentField += ch;
      }
    }
  }

  currentRow.push(currentField.trim());
  if (currentRow.some((cell) => cell.length > 0)) {
    rows.push(currentRow);
  }
  return rows;
}

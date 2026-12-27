import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

interface IncomingFaqContext {
  id: string;
  question: string;
  answer: string;
  category: string;
  score: number;
}

interface IncomingDocContext {
  docName: string;
  chunkIndex: number;
  text: string;
  score: number;
}

interface IncomingHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatRequestBody {
  query?: unknown;
  language?: unknown;
  conversationHistory?: unknown;
  faqMatch?: unknown;
  topFaqs?: unknown;
  docMatches?: unknown;
  threshold?: unknown;
}

const GEMINI_MODEL = 'gemini-3.5-flash-lite';
const GEMINI_TIMEOUT_MS = 15000;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (
    !apiKey ||
    apiKey === 'MY_GEMINI_API_KEY' ||
    apiKey === 'your_gemini_api_key_here'
  ) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: GEMINI_TIMEOUT_MS,
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });
}

function sanitizeFaq(raw: unknown): IncomingFaqContext | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (
    typeof obj.id !== 'string' ||
    typeof obj.question !== 'string' ||
    typeof obj.answer !== 'string' ||
    typeof obj.category !== 'string'
  ) {
    return null;
  }
  return {
    id: obj.id.slice(0, 40),
    question: obj.question.slice(0, 260),
    answer: obj.answer.slice(0, 750),
    category: obj.category.slice(0, 80),
    score: typeof obj.score === 'number' && Number.isFinite(obj.score) ? obj.score : 0,
  };
}

function sanitizeDoc(raw: unknown): IncomingDocContext | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.docName !== 'string' || typeof obj.text !== 'string') {
    return null;
  }
  return {
    docName: obj.docName.slice(0, 140),
    chunkIndex: typeof obj.chunkIndex === 'number' && Number.isFinite(obj.chunkIndex) ? obj.chunkIndex : 1,
    text: obj.text.slice(0, 550),
    score: typeof obj.score === 'number' && Number.isFinite(obj.score) ? obj.score : 0,
  };
}

function sanitizeHistory(raw: unknown): IncomingHistoryItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(-4)
    .map((entry): IncomingHistoryItem | null => {
      if (!entry || typeof entry !== 'object') return null;
      const obj = entry as Record<string, unknown>;
      if ((obj.role !== 'user' && obj.role !== 'assistant') || typeof obj.content !== 'string') {
        return null;
      }
      return {
        role: obj.role,
        content: obj.content.slice(0, 260),
      };
    })
    .filter((item): item is IncomingHistoryItem => item !== null);
}

export async function POST(req: NextRequest) {
  let body: ChatRequestBody;
  try {
    body = (await req.json()) as ChatRequestBody;
  } catch {
    return NextResponse.json(
      { ok: false, fallback: true, reason: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  const rawQuery = typeof body.query === 'string' ? body.query.trim() : '';
  if (!rawQuery || rawQuery.length > 1000) {
    return NextResponse.json(
      { ok: false, fallback: true, reason: 'Query must be between 1 and 1000 characters.' },
      { status: 400 }
    );
  }

  const ai = getAiClient();
  if (!ai) {
    return NextResponse.json({
      ok: false,
      fallback: true,
      reason: 'Gemini API key is not configured on the server. Using local NLP engine.',
    });
  }

  const language = body.language === 'te' ? 'te' : 'en';
  const threshold =
    typeof body.threshold === 'number' && Number.isFinite(body.threshold)
      ? Math.min(0.9, Math.max(0.05, body.threshold))
      : 0.2;

  const faqMatch = sanitizeFaq(body.faqMatch);
  const topFaqs = Array.isArray(body.topFaqs)
    ? body.topFaqs.slice(0, 3).map(sanitizeFaq).filter((f): f is IncomingFaqContext => f !== null)
    : [];
  const docMatches = Array.isArray(body.docMatches)
    ? body.docMatches.slice(0, 2).map(sanitizeDoc).filter((d): d is IncomingDocContext => d !== null)
    : [];
  const history = sanitizeHistory(body.conversationHistory);

  const systemInstruction =
    language === 'te'
      ? 'You are CampusAssist AI. Answer strictly from the provided campus FAQ/document context in clear, concise Telugu (తెలుగు), keeping filenames/acronyms (NOC, CGPA, SGPA, B.Tech) in English. Never invent policies, fees, dates, or rules. Cite exact document filenames when used. If context does not answer the question, state that briefly and suggest checking the relevant office. Keep under 130 words.'
      : 'You are CampusAssist AI. Answer strictly from the provided campus FAQ/document context in concise Markdown (under 130 words). Never invent policies, fees, dates, or rules. Cite exact document filenames when used. If context does not answer the question, state that briefly and suggest checking the relevant office.';

  const parts: string[] = [];

  if (history.length > 0) {
    parts.push(
      'History:\n' +
        history.map((h) => `${h.role === 'user' ? 'Q' : 'A'}: ${h.content}`).join('\n')
    );
  }

  if (faqMatch) {
    parts.push(
      `FAQ [${faqMatch.id}] (${faqMatch.category}, score ${faqMatch.score.toFixed(2)}): ${faqMatch.question}\nAnswer: ${faqMatch.answer}`
    );
  } else {
    parts.push(`FAQ: No match met threshold ${threshold.toFixed(2)}.`);
  }

  if (docMatches.length > 0) {
    parts.push(
      'Docs:\n' +
        docMatches
          .map((d) => `[${d.docName} #${d.chunkIndex}]: ${d.text}`)
          .join('\n')
    );
  }

  if (!faqMatch && topFaqs.length > 0) {
    parts.push(
      'Closest FAQs:\n' +
        topFaqs.map((f) => `- [${f.id}] ${f.question}`).join('\n')
    );
  }

  parts.push(`Question: ${rawQuery}`);
  const prompt = parts.join('\n\n');

  let timeoutHandle: ReturnType<typeof setTimeout> | undefined;
  try {
    const geminiPromise = ai.interactions.create({
      model: GEMINI_MODEL,
      input: prompt,
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: 'minimal',
      },
      store: false,
    });
    // Prevent unhandled rejection if the upstream SDK call fails after timeout wins
    geminiPromise.catch((lateErr) => {
      const msg = lateErr instanceof Error ? lateErr.message : 'Unknown error';
      console.error('[CampusAssist /api/chat] Late Gemini rejection after timeout:', msg);
    });

    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutHandle = setTimeout(() => {
        reject(new Error('GEMINI_TIMEOUT'));
      }, GEMINI_TIMEOUT_MS);
    });

    const interaction = await Promise.race([geminiPromise, timeoutPromise]);

    const text =
      typeof interaction?.output_text === 'string'
        ? interaction.output_text.trim()
        : '';

    if (!text) {
      console.warn('[CampusAssist /api/chat] Empty output_text returned from model:', GEMINI_MODEL);
      return NextResponse.json({
        ok: false,
        fallback: true,
        timedOut: false,
        reason: 'Hybrid AI returned an empty reply — showing Local NLP match',
      });
    }

    return NextResponse.json({
      ok: true,
      text,
      model: GEMINI_MODEL,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown Gemini error';
    console.error(`[CampusAssist /api/chat] Gemini (${GEMINI_MODEL}) error:`, message);

    const isTimeout =
      message === 'GEMINI_TIMEOUT' ||
      message.toLowerCase().includes('timeout') ||
      message.toLowerCase().includes('aborted');

    let reason = 'Hybrid AI unavailable — showing Local NLP match';
    if (isTimeout) {
      reason = 'Hybrid AI timed out (15s) — showing Local NLP match';
    } else if (message.includes('403') || message.includes('API_KEY') || message.includes('PERMISSION_DENIED')) {
      reason = 'Gemini API key unavailable or invalid — showing Local NLP match';
    } else if (message.includes('404') || message.includes('NOT_FOUND')) {
      reason = `Gemini model (${GEMINI_MODEL}) not found — showing Local NLP match`;
    } else if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
      reason = 'Hybrid AI rate limit reached — showing Local NLP match';
    }

    return NextResponse.json({
      ok: false,
      fallback: true,
      timedOut: isTimeout,
      reason,
    });
  } finally {
    if (timeoutHandle !== undefined) {
      clearTimeout(timeoutHandle);
    }
  }
}

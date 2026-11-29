// POST /api/chat: validasi -> rate limit -> cari konteks (pgvector) -> stream jawaban Bayka -> simpan log.
import { createGoogle } from '@ai-sdk/google';
import { createGroq } from '@ai-sdk/groq';
import type { APIRoute } from 'astro';
import {
  DATABASE_URL,
  EMBEDDING_MODEL,
  GEMINI_API_KEY,
  GEMINI_MODEL,
  GROQ_API_KEY,
  GROQ_MODEL,
} from 'astro:env/server';
import { z } from 'astro/zod';
import { createDb, type Db } from '@/lib/db';
import { buildSystemPrompt, startAnswer, type Answer, type ChatProvider } from '@/lib/llm';
import { findContext, type ContextChunk } from '@/lib/rag';
import { consumeRateLimit, visitorKey } from '@/lib/ratelimit';
import { chatLogs } from '@/lib/schema';

export const prerender = false;

const MAX_QUESTION_LENGTH = 500; // sama dengan maxlength input di AskBayu.vue

const bodySchema = z.object({
  question: z.string().trim().min(1).max(MAX_QUESTION_LENGTH),
  history: z
    .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().max(2000) }))
    .max(6)
    .default([]),
});

let db: Db | undefined; // dipakai ulang selama instance function masih hangat

const errorResponse = (status: number, error: string) =>
  new Response(JSON.stringify({ error }), { status, headers: { 'content-type': 'application/json' } });

function providers(): ChatProvider[] {
  const list: ChatProvider[] = [];
  if (GEMINI_API_KEY) list.push({ name: GEMINI_MODEL, model: createGoogle({ apiKey: GEMINI_API_KEY })(GEMINI_MODEL) });
  if (GROQ_API_KEY) list.push({ name: GROQ_MODEL, model: createGroq({ apiKey: GROQ_API_KEY })(GROQ_MODEL) });
  return list;
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (!DATABASE_URL || !GEMINI_API_KEY) return errorResponse(503, 'Bayka is not set up yet.');

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return errorResponse(400, `Please send a question of 1 to ${MAX_QUESTION_LENGTH} characters.`);
  const { question, history } = parsed.data;

  db ??= createDb(DATABASE_URL);
  if (!(await consumeRateLimit(db, await visitorKey(clientAddress, DATABASE_URL)))) {
    return errorResponse(429, "That's a lot of questions for one hour. Try again later, or ask Bayu directly.");
  }

  let context: ContextChunk[] = [];
  try {
    context = await findContext(db, { apiKey: GEMINI_API_KEY, model: EMBEDDING_MODEL }, question);
  } catch (error) {
    // Embedding hanya ada di Gemini. Tanpa konteks, Bayka masih bisa memberi kontak dan bilang belum tahu.
    console.error('[chat] context lookup failed:', error);
  }

  let answer: Answer;
  try {
    answer = await startAnswer(providers(), {
      system: buildSystemPrompt(context),
      messages: [...history, { role: 'user', content: question }],
      abortSignal: request.signal,
    });
  } catch (error) {
    console.error('[chat] all providers failed:', error);
    return errorResponse(502, "Bayka can't answer right now. Please try again in a moment.");
  }

  const encoder = new TextEncoder();
  const database = db;
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      let text = '';
      try {
        for await (const chunk of answer.chunks) {
          text += chunk;
          controller.enqueue(encoder.encode(chunk));
        }
      } catch (error) {
        if (!request.signal.aborted) {
          console.error('[chat] stream failed:', error);
          controller.enqueue(encoder.encode('\n\nSorry, the answer was cut off. Please ask again.'));
        }
      }
      // Simpan sebelum stream ditutup: setelah respons selesai, function serverless bisa langsung dihentikan.
      await database
        .insert(chatLogs)
        .values({ question, answer: text, model: answer.provider })
        .catch((error: unknown) => console.error('[chat] log failed:', error));
      if (!request.signal.aborted) controller.close(); // pengunjung menutup/menghentikan: stream sudah dibatalkan
    },
  });

  return new Response(body, {
    headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
  });
};

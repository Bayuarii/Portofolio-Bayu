// Retrieval: embed teks dengan Gemini, cari potongan terdekat di pgvector.
// Dipakai /api/chat (pertanyaan) dan scripts/ingest.ts (dokumen), jadi konfigurasi dioper, bukan dibaca dari env.
import { createGoogle } from '@ai-sdk/google';
import { embed, embedMany } from 'ai';
import { cosineDistance, sql } from 'drizzle-orm';
import type { Db } from './db';
import { documents, EMBEDDING_DIMENSIONS } from './schema';

export interface EmbeddingConfig {
  apiKey: string;
  model: string;
}

type TaskType = 'RETRIEVAL_DOCUMENT' | 'RETRIEVAL_QUERY';

function embeddingOptions(config: EmbeddingConfig, taskType: TaskType) {
  return {
    model: createGoogle({ apiKey: config.apiKey }).embedding(config.model),
    providerOptions: { google: { outputDimensionality: EMBEDDING_DIMENSIONS, taskType } },
  };
}

export async function embedDocuments(config: EmbeddingConfig, values: string[]): Promise<number[][]> {
  const { embeddings } = await embedMany({ ...embeddingOptions(config, 'RETRIEVAL_DOCUMENT'), values });
  return embeddings;
}

export interface ContextChunk {
  source: string;
  chunk: string;
}

/** Potongan portofolio paling relevan untuk pertanyaan, terdekat dulu. */
export async function findContext(
  db: Db,
  config: EmbeddingConfig,
  question: string,
  limit = 5,
): Promise<ContextChunk[]> {
  const { embedding } = await embed({ ...embeddingOptions(config, 'RETRIEVAL_QUERY'), value: question });
  return db
    .select({ source: documents.source, chunk: documents.chunk })
    .from(documents)
    .orderBy(sql`${cosineDistance(documents.embedding, embedding)}`)
    .limit(limit);
}

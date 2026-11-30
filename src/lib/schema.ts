// Skema database (Neon Postgres + pgvector). Migrasi: `npm run db:generate` lalu `npm run db:migrate`.
import { index, integer, pgTable, serial, text, timestamp, vector } from 'drizzle-orm/pg-core';

/** Harus sama dengan dimensi embedding yang diminta di lib/rag.ts. */
export const EMBEDDING_DIMENSIONS = 768;

/** Potongan konten portofolio + embedding, diisi ulang oleh scripts/ingest.ts. */
export const documents = pgTable(
  'documents',
  {
    id: serial('id').primaryKey(),
    source: text('source').notNull(),
    chunk: text('chunk').notNull(),
    embedding: vector('embedding', { dimensions: EMBEDDING_DIMENSIONS }).notNull(),
  },
  (t) => [index('documents_embedding_idx').using('hnsw', t.embedding.op('vector_cosine_ops'))],
);

/** Jendela tetap per pengunjung. `key` = HMAC dari IP, IP asli tidak disimpan. */
export const rateLimits = pgTable('rate_limits', {
  key: text('key').primaryKey(),
  windowStart: timestamp('window_start', { withTimezone: true }).notNull(),
  count: integer('count').notNull(),
});

/** Pertanyaan dan jawaban Bayka, tanpa IP, untuk melihat apa yang ditanyakan pengunjung. */
export const chatLogs = pgTable('chat_logs', {
  id: serial('id').primaryKey(),
  question: text('question').notNull(),
  answer: text('answer').notNull(),
  model: text('model').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

/** Kontak yang ditinggalkan pengunjung lewat form di jendela Bayka. Dikirim juga ke Telegram. */
export const leads = pgTable('leads', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  contact: text('contact').notNull(),
  message: text('message').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

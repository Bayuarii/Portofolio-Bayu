// Isi ulang tabel `documents`: konten portofolio -> potongan -> embedding -> Neon.
// Jalankan setiap konten berubah: `npm run ingest` (butuh DATABASE_URL dan GEMINI_API_KEY di .env).
// Cek potongan tanpa API: `npm run ingest -- --dry`.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { aboutIntro, ovenItems, person, softSkills, stack, whatIDo } from '../src/data/site';
import { createDb } from '../src/lib/db';
import { embedDocuments } from '../src/lib/rag';
import { documents } from '../src/lib/schema';

interface Chunk {
  source: string;
  chunk: string;
}

const CONTENT_DIR = path.resolve(import.meta.dirname, '../src/content');
// Folder knowledge/ (opsional): fakta tentang Bayu yang tidak tampil di halaman, hanya dibaca Bayka.
const FOLDERS = [
  { dir: 'projects', kind: 'project' },
  { dir: 'experience', kind: 'experience' },
  { dir: 'knowledge', kind: 'about Bayu' },
] as const;
// Field frontmatter yang tidak berguna untuk menjawab pertanyaan
const SKIP_FIELDS = new Set(['order', 'image', 'imageAlt', 'logo', 'label', 'link']);

/** Baris TODO adalah penanda konten yang belum ada; jangan sampai Bayka membacanya sebagai fakta. */
const withoutTodo = (text: string) =>
  text
    .split('\n')
    .filter((line) => !line.includes('TODO'))
    .join('\n')
    .trim();

function splitFrontmatter(raw: string): { fields: string; body: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { fields: '', body: raw };
  const fields = match[1]
    .split(/\r?\n/)
    .map((line) => line.match(/^\s*(\w+):\s*(.+)$/))
    .filter((m): m is RegExpMatchArray => m !== null && !SKIP_FIELDS.has(m[1]))
    .map(([, key, value]) => `${key}: ${value.replace(/^['"[]|['"\]]$/g, '')}`)
    .join('\n');
  return { fields, body: match[2] };
}

/** Satu file markdown -> ringkasan (frontmatter) + satu potongan per heading `##`. */
function chunkMarkdown(file: string, kind: string, raw: string): Chunk[] {
  const { fields, body } = splitFrontmatter(raw);
  const title = fields.match(/^(?:title|org): (.+)$/m)?.[1] ?? path.basename(file, '.md');
  const label = `${title} (${kind})`;
  const chunks: Chunk[] = [];

  const summary = withoutTodo(fields);
  if (summary) chunks.push({ source: file, chunk: `${label}\n${summary}` });

  for (const section of body.split(/^## /m)) {
    const [heading, ...rest] = section.split('\n');
    const text = withoutTodo(rest.join('\n'));
    if (!text) continue;
    chunks.push({ source: `${file}#${heading.trim()}`, chunk: `${label}, ${heading.trim()}:\n${text}` });
  }
  return chunks;
}

async function markdownChunks(): Promise<Chunk[]> {
  const chunks: Chunk[] = [];
  for (const { dir, kind } of FOLDERS) {
    const files = await readdir(path.join(CONTENT_DIR, dir)).catch(() => [] as string[]);
    for (const name of files.filter((f) => f.endsWith('.md'))) {
      const raw = await readFile(path.join(CONTENT_DIR, dir, name), 'utf8');
      chunks.push(...chunkMarkdown(`${dir}/${name}`, kind, raw));
    }
  }
  return chunks;
}

/** Data di src/data/site.ts yang tampil di homepage (profil, skills, project yang masih berjalan). */
function siteChunks(): Chunk[] {
  const contact = [
    `Email: ${person.email}`,
    person.whatsapp && `WhatsApp: ${person.whatsapp}`,
    `LinkedIn: ${person.linkedin}`,
    `GitHub: ${person.github}`,
    `CV (PDF download): ${person.cv}`,
  ].filter(Boolean);

  return [
    {
      source: 'site/profile',
      chunk: [
        `${person.name} (Bayu) is a web developer and machine learning engineer.`,
        `Informatics student at ${person.university}, ${person.city}.`,
        aboutIntro,
        'More than 3 years writing code and more than 50 campus projects.',
      ].join('\n'),
    },
    { source: 'site/contact', chunk: `How to contact Bayu:\n${contact.join('\n')}` },
    {
      source: 'site/skills',
      chunk: [
        `What Bayu does: ${whatIDo.join(', ')}.`,
        `Tech stack: ${stack.map((s) => `${s.name} (${s.role})`).join(', ')}.`,
        `Soft skills: ${softSkills.join(', ')}.`,
      ].join('\n'),
    },
    {
      // Satu potongan, supaya pertanyaan "sedang mengerjakan apa sekarang" menemukan semuanya sekaligus.
      source: 'site/in-progress',
      chunk: [
        'What Bayu is currently working on right now (work in progress, not finished yet):',
        ...ovenItems.map((item) => `- ${item.title} (${item.status}, ${item.tag}): ${item.description}`),
      ].join('\n'),
    },
  ];
}

async function main() {
  const chunks = [...siteChunks(), ...(await markdownChunks())];
  // `npm run ingest -- --dry`: tampilkan potongan saja, tanpa API dan database
  if (process.argv.includes('--dry')) {
    for (const c of chunks) console.log(`--- ${c.source}
${c.chunk}
`);
    console.log(`${chunks.length} potongan.`);
    return;
  }

  const { DATABASE_URL, GEMINI_API_KEY, EMBEDDING_MODEL = 'gemini-embedding-2' } = process.env;
  if (!DATABASE_URL || !GEMINI_API_KEY) throw new Error('Isi DATABASE_URL dan GEMINI_API_KEY di .env dulu.');

  console.log(`${chunks.length} potongan, membuat embedding dengan ${EMBEDDING_MODEL}...`);
  const embeddings = await embedDocuments(
    { apiKey: GEMINI_API_KEY, model: EMBEDDING_MODEL },
    chunks.map((c) => c.chunk),
  );

  const db = createDb(DATABASE_URL);
  // Satu batch = satu transaksi: tabel tidak pernah kosong di tengah jalan bagi /api/chat.
  await db.batch([
    db.delete(documents),
    db.insert(documents).values(chunks.map((c, i) => ({ ...c, embedding: embeddings[i] }))),
  ]);
  console.log(`Selesai: ${chunks.length} potongan tersimpan di tabel documents.`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});

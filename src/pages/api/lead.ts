// POST /api/lead: validasi -> rate limit -> simpan ke Neon -> notifikasi Telegram.
import type { APIRoute } from 'astro';
import { DATABASE_URL, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID } from 'astro:env/server';
import { z } from 'astro/zod';
import { createDb, type Db } from '@/lib/db';
import { consumeRateLimit, visitorKey } from '@/lib/ratelimit';
import { leads } from '@/lib/schema';

export const prerender = false;

const LEADS_PER_HOUR = 5;

const bodySchema = z.object({
  name: z.string().trim().min(1).max(80),
  // Email atau nomor WhatsApp
  contact: z
    .string()
    .trim()
    .max(120)
    .refine((v) => z.email().safeParse(v).success || /^\+?[\d\s()-]{8,20}$/.test(v)),
  message: z.string().trim().min(1).max(1000),
  website: z.string().max(0).optional(), // honeypot: tidak terlihat oleh manusia, sering diisi bot
});

let db: Db | undefined;

const json = (status: number, body: object) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

async function notifyTelegram(text: string) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) return;
  // Teks biasa tanpa parse_mode, supaya isi dari pengunjung tidak perlu di-escape.
  const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text, disable_web_page_preview: true }),
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new Error(`Telegram ${res.status}: ${await res.text()}`);
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (!DATABASE_URL) return json(503, { error: 'The contact form is not set up yet. Please use WhatsApp or email.' });

  const raw = await request.json().catch(() => null);
  // Bot yang mengisi honeypot mendapat jawaban sukses palsu, supaya tidak mencoba lagi.
  if (raw && typeof raw === 'object' && 'website' in raw && raw.website) return json(200, { ok: true });
  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path[0];
    const error =
      field === 'contact'
        ? 'Please enter a valid email or WhatsApp number.'
        : 'Please fill in your name and a message (up to 1000 characters).';
    return json(400, { error });
  }
  const { name, contact, message } = parsed.data;

  db ??= createDb(DATABASE_URL);
  const key = await visitorKey(clientAddress, DATABASE_URL);
  if (!(await consumeRateLimit(db, `lead:${key}`, LEADS_PER_HOUR))) {
    return json(429, { error: 'You already sent a few messages. Bayu will get back to you soon.' });
  }

  await db.insert(leads).values({ name, contact, message });
  // Lead sudah tersimpan; gagal notifikasi cukup dicatat, pengunjung tetap mendapat sukses.
  await notifyTelegram(`New lead from the portfolio\n\nName: ${name}\nContact: ${contact}\n\n${message}`).catch(
    (error: unknown) => console.error('[lead] telegram failed:', error),
  );
  return json(200, { ok: true });
};

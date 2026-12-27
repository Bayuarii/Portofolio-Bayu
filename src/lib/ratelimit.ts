// Batas pesan per pengunjung, disimpan di Neon (jendela tetap 1 jam).
import { sql } from 'drizzle-orm';
import type { Db } from './db';

export const RATE_LIMIT = { max: 20, windowMinutes: 60 } as const;

/**
 * HMAC dari IP dengan kunci rahasia server: IP asli tidak tersimpan dan hash tidak bisa ditebak balik
 * dengan mencoba semua alamat IPv4.
 */
export async function visitorKey(ip: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
  ]);
  const signature = await crypto.subtle.sign('HMAC', key, enc.encode(ip));
  // base64url tanpa Buffer, supaya jalan juga di Cloudflare Workers
  return btoa(String.fromCharCode(...new Uint8Array(signature)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

/** Hitung pesan ini dan kembalikan true bila masih di bawah batas. Satu query atomik, aman bila paralel. */
export async function consumeRateLimit(db: Db, key: string, max: number = RATE_LIMIT.max): Promise<boolean> {
  const window = sql.raw(`interval '${RATE_LIMIT.windowMinutes} minutes'`);
  const rows = await db.execute<{ count: number }>(sql`
    insert into rate_limits (key, window_start, count) values (${key}, now(), 1)
    on conflict (key) do update set
      count = case when rate_limits.window_start < now() - ${window} then 1 else rate_limits.count + 1 end,
      window_start = case when rate_limits.window_start < now() - ${window} then now() else rate_limits.window_start end
    returning count
  `);
  // shortcut: baris lama tidak pernah dihapus; tambahkan pembersihan berkala bila tabel membesar.
  return Number(rows.rows[0]?.count ?? 0) <= max;
}

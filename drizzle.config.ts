import { defineConfig } from 'drizzle-kit';

// drizzle-kit tidak membaca .env sendiri; Node 20.12+ bisa memuatnya tanpa dependency tambahan.
try {
  process.loadEnvFile();
} catch {
  // Tidak ada .env (mis. CI): pakai environment yang sudah ada.
}

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/lib/schema.ts',
  out: './drizzle',
  dbCredentials: { url: process.env.DATABASE_URL ?? '' },
});

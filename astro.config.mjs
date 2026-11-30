// @ts-check
import { defineConfig, envField } from 'astro/config';
import vue from '@astrojs/vue';
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';

const secret = { context: /** @type {const} */ ('server'), access: /** @type {const} */ ('secret') };

// Halaman di-prerender (static). Endpoint API memakai `export const prerender = false`.
export default defineConfig({
  // URL produksi untuk canonical, Open Graph dan sitemap. Ganti bila memakai domain sendiri.
  site: 'https://portofolio-bayu.vercel.app',
  output: 'static',
  adapter: vercel(),
  integrations: [vue()],
  env: {
    // Dibaca saat runtime di server (Vercel Function), tidak pernah masuk bundle browser.
    // Opsional supaya build tetap jalan tanpa key; /api/chat membalas 503 bila belum diisi.
    schema: {
      GEMINI_API_KEY: envField.string({ ...secret, optional: true }),
      GEMINI_MODEL: envField.string({ ...secret, default: 'gemini-3.8-flash' }),
      GROQ_API_KEY: envField.string({ ...secret, optional: true }),
      GROQ_MODEL: envField.string({ ...secret, default: 'openai/gpt-oss-120b' }),
      EMBEDDING_MODEL: envField.string({ ...secret, default: 'gemini-embedding-2' }),
      DATABASE_URL: envField.string({ ...secret, optional: true }),
      TELEGRAM_BOT_TOKEN: envField.string({ ...secret, optional: true }),
      TELEGRAM_CHAT_ID: envField.string({ ...secret, optional: true }),
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});

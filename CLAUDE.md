# Portfolio Putu Bayu Ari Pradnya

Website personal branding untuk Putu Bayu Ari Pradnya, Web Developer & Machine Learning Engineer,
mahasiswa Informatika UPN "Veteran" Jawa Timur. Target: recruiter, calon klien, dan rekan riset.

Desain final ada di folder `design/`:
- `design/Main.dc.html` = homepage light mode (acuan utama)
- `design/Main-dark.dc.html` = homepage dark mode

File itu adalah mockup dari kanvas desain. Ikuti tata letak, warna, teks, dan animasinya,
tapi tulis ulang sebagai komponen Astro/Vue yang bersih. Jangan menyalin `support.js`, tag `<x-dc>`, atau `<helmet>`.

## Aturan utama
- Hosting 100% gratis di Cloudflare Workers (free plan, keputusan 2026-12-27; sebelumnya Vercel). Jangan menambah layanan berbayar.
  Kode server jalan di runtime Workers: tanpa API khusus Node (mis. `Buffer`). CPU free 10 ms/request (waktu tunggu I/O tidak dihitung).
- Semua API key hanya di environment variable server, tidak pernah di kode frontend.
- Bahasa konten website: Inggris. Komentar kode boleh Indonesia.
- Hormati `prefers-reduced-motion`: matikan Lenis, marquee, latar beranimasi, dan animasi scroll.
- Responsif sampai lebar 360px. Fokus keyboard terlihat. Kontras teks minimal 4.5:1.

## Tech stack
| Bagian | Pilihan |
|---|---|
| Framework | Astro + `@astrojs/cloudflare` (halaman static, endpoint API di Worker) |
| Komponen interaktif | Vue 3 sebagai Astro island (`client:visible` / `client:idle`) |
| Styling | Tailwind CSS, warna lewat CSS variable (lihat Design tokens) |
| Konten | Markdown + Astro Content Collections (`src/content/projects`, `src/content/experience`) |
| Animasi | GSAP + ScrollTrigger + SplitText, Motion (motion.dev, paket `motion` vanilla, bisa dipakai di Astro dan Vue), Lenis. Kode di `src/scripts/motion/`, animasi CSS di `src/styles/animations.css` |
| LLM | Gemini (utama) + Groq (fallback) lewat Vercel AI SDK |
| Database | Neon Postgres + pgvector, akses lewat Drizzle ORM |
| Validasi | Zod |
| Notifikasi lead | Telegram Bot API |

## Struktur folder
```
src/
  content/
    projects/      melora.md, promptlab.md, hydro-siak.md, sentiment-svm.md, bybangunan.md, cahaya-laundry.md
    experience/    satu file .md per pengalaman (order, org, place, role, type, start, end, summary)
  components/
    Nav.astro, ThemeSwitch.vue, Hero.astro, Typewriter.vue, TechMarquee.astro,
    About.astro, ProjectRail.vue, Skills.astro, Oven.astro, ExperienceList.vue,
    AskBayu.vue, Contact.astro, AnimatedBackgrounds/*.astro
  layouts/Base.astro          (Lenis + GSAP init, theme script di <head> agar tidak flicker)
  pages/
    index.astro
    api/chat.ts               (RAG + Gemini -> fallback Groq, streaming)
    api/lead.ts               (simpan lead + notif Telegram)
  lib/ llm.ts, rag.ts, ratelimit.ts, db.ts
  styles/tokens.css
scripts/ingest.ts             (baca src/content -> chunk -> embed -> simpan ke Neon)
public/ cv/Putu-Bayu-CV.pdf, images/
```

## Design tokens
Font: `Instrument Serif` italic untuk kata aksen, `Inter Tight` untuk semua teks lain
(judul uppercase weight 700, letter-spacing -0.03em). `JetBrains Mono` hanya untuk baris terminal.

```css
:root {                       /* light */
  --bg: #FFFFFF;  --surface: #F2F5EF;  --surface-2: #FFFFFF;  --line: #DCE5D4;
  --text: #273338; --text-2: #52605A;  --label: #527554;      --accent-serif: #2B5748;
  --forest: #2B5748; --lime: #D3F36B;  --sage: #9CB080;
  --btn-bg: #2B5748; --btn-text: #FFFFFF;
}
[data-theme="dark"] {
  --bg: #121A1C;  --surface: #202C2F;  --surface-2: #1A2427;  --line: #2C3A3C;
  --text: #EAF0E6; --text-2: #A7B4AC;  --label: #9CB080;      --accent-serif: #9CB080;
  --forest: #2B5748; --lime: #D3F36B;  --sage: #9CB080;
  --btn-bg: #D3F36B; --btn-text: #273338;
}
```
`--label` light memakai `#527554` (mockup `#618764` hanya 4.07:1). Token turunan lain ada di `src/styles/tokens.css`.
Aturan warna: latar putih/gelap + satu bidang berwarna saja (`--forest`). Lime hanya untuk sorotan kecil
(kapsul kata hero, label status, tombol utama di dark mode). Jangan membuat kartu dengan warna berbeda-beda.

## Theme switch
Toggle di navbar (sun/moon, knob bergeser). Set `data-theme` di `<html>`, simpan di `localStorage`,
default ikut `prefers-color-scheme`. Script kecil inline di `<head>` agar tidak ada kedipan tema.
Transisi warna 300ms.

## Section homepage (urutan)
1. Nav pill sticky: About, Work, Skills, Experience, Ask Bayka, tombol CV (download), theme switch, Let's talk.
2. Hero: badge nama, "BUILDING / {kata diketik: intelligent, useful, scalable, human} / WEB & ML PRODUCTS".
   "BUILDING" muncul outline lalu terisi. Latar: grid tipis + jaringan node yang tergambar dan berdenyut.
   Tombol: See my work, Download CV.
3. Pita marquee tech stack (forest + lime), logo berwarna asli dari `simple-icons` di kotak putih. Hanya tech stack, tanpa library Python.
   Daftar tunggal di `stack` (`src/data/site.ts`), dipakai juga oleh kartu "Tools I reach for".
4. About: teks outline raksasa "WEB DEVELOPER ML ENGINEER" bergerak di belakang. Foto berwarna yang melayang
   (tanpa kotak deteksi dan garis scan, keputusan 2026-12-27), lencana bulat berputar. Statistik: 3+ years writing code,
   N public repositories (otomatis dari GitHub), 50+ campus projects.
5. Selected work: rel horizontal, kartu sama ukuran (420x560), bingkai mockup browser, scroll-snap.
   Tanpa pin dan tanpa membajak roda mouse: scroll vertikal selalu menggerakkan halaman (keputusan 2026-11-28).
   Rel digeser lewat tombol panah kiri/kanan di samping judul, swipe horizontal (touchpad/HP), atau keyboard.
   Garis progres di bawah rel menunjukkan posisi. Snap per kartu.
   Kartu terakhir "+N more on GitHub".
6. Skills & expertise: bento. What I do (chip), kartu "3+ years of programming", marquee tools, soft skills.
   Latar: kontur topografi yang bergeser pelan.
7. Still in the oven: 3 kartu forest seragam (Retinopathy thesis, Brain tumor segmentation, This website),
   label status dengan spinner + progress bar bergerak. Tanpa checklist.
8. Experience: judul kiri, bingkai kanan setinggi ~3 item, isi di-scroll di dalam bingkai.
   Item di tengah bingkai opacity 1 dan nomornya terisi forest, lainnya 0.3. Latar pola titik bergerak.
9. Ask Bayu: section forest, judul besar "Too busy to scroll? Just ask Bayka.", jendela chat lebar ~960px,
   chip pertanyaan cepat, indikator mengetik, tombol "Talk to the real Bayu" (WhatsApp). Latar cincin orbit.
10. Contact: "LET'S talk.", email, WhatsApp, Download CV, LinkedIn, GitHub.
11. Tombol melayang "Ask Bayka" di kanan bawah.

## Responsif (dikerjakan bersamaan dengan setiap section, bukan di akhir)
Desain di folder `design/` hanya versi desktop 1440px. Versi HP dan tablet dibuat di kode dengan aturan ini:
- Breakpoint Tailwind: `sm` 640, `md` 768, `lg` 1024, `xl` 1280. Mobile-first.
- Ukuran judul pakai `clamp()`, contoh hero `clamp(48px, 9vw, 112px)`, judul section `clamp(40px, 6vw, 72px)`.
- Nav: di bawah `md` jadi tombol menu (hamburger) yang membuka panel; theme switch dan Let's talk tetap terlihat.
- Hero: kata yang diketik tanpa `min-width` di HP; garis dekorasi kiri-kanan disembunyikan di bawah `md`.
- About: foto di atas teks di bawah `lg`; teks raksasa di belakang dikecilkan; statistik tetap 3 kolom tapi angka lebih kecil.
- Selected work: di bawah `lg` scroll horizontal dengan snap; kartu 85vw x 520px.
- Skills dan Still in the oven: grid 3 kolom jadi 1 kolom di bawah `md`, 2 kolom di `md`.
- Experience: judul di atas bingkai di bawah `lg`; bingkai tetap setinggi ~3 item.
- Ask Bayu: jendela chat full width, chip pertanyaan bisa di-scroll horizontal.
- Contact: tombol menumpuk vertikal di bawah `sm`.
- Tidak boleh ada scroll horizontal di level halaman. Uji di 360, 390, 768, 1024, 1440.
- Area sentuh minimal 44px. Latar beranimasi boleh disederhanakan di HP demi performa.

## Animasi
- Lenis untuk smooth scroll (lerp ~0.1), disambungkan ke `gsap.ticker`.
- GSAP SplitText: judul section muncul per kata (yPercent 60 -> 0, opacity 0 -> 1, stagger 0.08, start "top 80%").
- Motion: kartu masuk dengan `inView` (y 24 -> 0, spring), hover y -8 dan border lime/sage.
- Satu momen pembuka di hero. Elemen lain muncul saat discroll lewat atribut, bukan per komponen
  (logika di `src/scripts/motion/scroll.ts`):
  `main h2` otomatis (kata naik dari balik mask), `data-reveal="lines"` (paragraf per baris),
  `data-reveal` (blok naik + muncul), `data-stagger` (anak grup muncul berurutan: chip, tombol, statistik),
  `data-card` (spring Motion), `data-count` (angka menghitung),
  `data-parallax` / `data-parallax-x` / `data-zoom` / `data-clip-reveal` (latar mengikuti scroll).
- Kaidah: sekali jalan, mulai saat elemen di 85% tinggi layar, durasi 0.6-1s ease-out, jarak gerak 24px (HP) / 40px
  (desktop), isi layar pertama tidak disembunyikan. Jangan pasang reveal di elemen dekat ujung halaman (footer):
  titik pemicunya tidak pernah tercapai.
- Animasi berjalan juga di HP.

## Hindari "AI slop"
- Tidak ada gradien dekoratif, glow, atau emoji. Ikon brand berwarna hanya untuk logo tech stack (keputusan 2026-11-28):
  warna asli persis, selalu di kotak terang/netral (tidak langsung di atas forest), nama teknologi selalu tertulis di sebelahnya.
- Tidak ada label kapital kecil dengan garis di atas setiap judul.
- Tidak ada "→" di teks tombol, tidak ada pemisah "·".
- Copy ditulis sebagai developer sungguhan, spesifik, tanpa kata pemasaran.

## Chatbot "Bayka" (section Ask Bayka)
Alur `/api/chat`:
1. Validasi input (Zod), batasi 500 karakter. Rate limit per IP (mis. 20 pesan/jam) disimpan di Neon.
2. Embed pertanyaan dengan `gemini-embedding-2`, ambil 5 chunk terdekat dari tabel `documents` (pgvector).
3. Kirim system prompt + chunk + riwayat singkat (6 pesan) ke `GEMINI_MODEL`. Jika gagal sebelum mulai menjawab
   (429/5xx/key salah), ulangi ke Groq (`GROQ_MODEL`). Gagal di tengah jawaban tidak diulang.
4. Stream jawaban (text/plain) ke widget, simpan pertanyaan + jawaban + model ke `chat_logs` (tanpa IP).
System prompt: asisten bernama "Bayka" (asisten AI Bayu), hanya menjawab dari konteks portofolio, tidak mengarang,
tidak membuat komitmen (harga, jadwal, kerja). Jika di luar konteks atau serius, arahkan ke WhatsApp/email.
Jawab dalam bahasa pengguna. Pertanyaan di luar topik (pengetahuan umum, tugas, minta kode) ditolak sopan.
Env dibaca lewat `astro:env/server` (skema di `astro.config.mjs`); tanpa key/DB, `/api/chat` membalas 503.

Sumber jawaban (`npm run ingest`, dijalankan ulang setiap konten berubah; `-- --dry` untuk melihat potongan):
`src/content/projects`, `src/content/experience`, data di `src/data/site.ts`, dan folder opsional `src/content/knowledge/*.md`
(fakta tentang Bayu yang tidak tampil di halaman, ditulis Bayu sendiri). Baris berisi `TODO` dilewati.
Setup database: `npm run db:migrate` (migrasi di `drizzle/`, termasuk `CREATE EXTENSION vector`). Ubah skema:
edit `src/lib/schema.ts` lalu `npm run db:generate`. Tes fallback provider: `npm test`.

Tabel: `documents(id, source, chunk, embedding vector(768))`, `chat_logs`, `rate_limits` (key = HMAC IP).
Dimensi vector = `EMBEDDING_DIMENSIONS` di `src/lib/schema.ts`.

Lead: tombol "Leave your contact" di jendela Bayka membuka form (nama, email/WA, pesan, honeypot) ke `/api/lead`.
Zod -> rate limit 5/jam (`lead:` + HMAC IP) -> simpan ke `leads` -> `sendMessage` Telegram (gagal notif tidak membatalkan simpan).

## Environment variables (.env, jangan di-commit)
```
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.8-flash
GROQ_API_KEY=
GROQ_MODEL=openai/gpt-oss-120b
EMBEDDING_MODEL=gemini-embedding-2
DATABASE_URL=
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
PUBLIC_WHATSAPP_NUMBER=
GITHUB_TOKEN=            # opsional, menaikkan batas GitHub API saat build
```
Deploy (Cloudflare Workers Builds dari GitHub): build `npm run build`, deploy `npx wrangler deploy`
(config dibuat adapter di `dist/server/wrangler.json`). Build variable: `SITE_URL`, `PUBLIC_WHATSAPP_NUMBER`. Secret runtime di Workers > Settings > Variables and Secrets.
Tes lokal hasil build di runtime Workers: `npm run build` lalu `npx wrangler dev` (membaca `.env`).

Jumlah repo GitHub (tanpa fork) diambil saat build (`src/lib/github.ts`), cadangan `publicReposFallback` di `site.ts`.
Build ulang harian lewat `.github/workflows/daily-rebuild.yml` (build + `wrangler deploy`), butuh secret GitHub
`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `SITE_URL`, `PUBLIC_WHATSAPP_NUMBER`.
Buat `.env.example` tanpa nilai. Pastikan `.env` ada di `.gitignore`.

## Konten yang masih placeholder
Foto profil, screenshot project, deskripsi ByBangunan dan Cahaya Laundry, hasil analisis sentimen,
isi Experience (organisasi, peran, tahun), file CV PDF, nomor WhatsApp. Tandai dengan `TODO:` dan jangan dikarang.

## Urutan kerja
1. Setup Astro + Vue + Tailwind + tokens + theme switch, deploy kosong (sekarang Cloudflare).
2. Bangun section statis sesuai desain (light dan dark), langsung responsif per section (lihat bagian Responsif).
3. Tambah animasi (Lenis, GSAP, Motion) dan latar beranimasi.
4. Content Collections untuk projects dan experience.
5. Chatbot: Neon + pgvector, `scripts/ingest.ts`, `/api/chat`, widget AskBayu.
6. Lead + Telegram, SEO (meta, Open Graph), Lighthouse >= 90.
Kerjakan per langkah, tunjukkan rencana dulu, lalu commit setiap langkah selesai.

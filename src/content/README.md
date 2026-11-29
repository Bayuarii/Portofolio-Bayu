# Konten portfolio

Isi folder ini tampil di homepage dan menjadi sumber jawaban chatbot "Ask Bayu".
Schema (field wajib, tipe) ada di `src/content.config.ts`. Build gagal dengan pesan jelas jika ada field yang salah.

Konten lain (About, Skills, Still in the oven, link kontak) ada di `src/data/site.ts`.

## Menambah project

Buat file baru di `projects/`, misalnya `projects/nama-project.md`:

```md
---
title: Nama Project
order: 7                  # urutan di rel, harus unik
category: Web app
summary: Satu atau dua kalimat yang tampil di kartu.
stack: [Laravel, Vue]     # tampil di kartu jika tidak ada link
link:                     # opsional, menggantikan stack di kartu
  href: https://contoh.vercel.app
  label: Visit the site
repo: https://github.com/Bayuarii/nama-repo   # opsional
image: ../../assets/projects/nama-project.png # opsional
imageAlt: Halaman utama Nama Project          # wajib jika image diisi
---

## What it does
## How it works
## My role
## Results
```

Body di bawah frontmatter tidak tampil di kartu, tapi dibaca chatbot. Tulis fakta saja; yang belum diketahui tandai `TODO:`.

Angka "+N more on GitHub" dihitung otomatis saat build: repo publik milikmu di GitHub (tanpa fork,
`src/lib/github.ts`) yang belum diwakili kartu. Isi `repo` di project yang punya repo; project tanpa `repo`
(misalnya UI/UX design) tidak mengurangi angka itu.

## Menambah screenshot

1. Simpan gambar di `src/assets/projects/` (PNG/JPG, lebar minimal 840px, rasio kira-kira 4:3).
2. Isi `image` dan `imageAlt` di frontmatter project.

Gambar otomatis dikonversi ke WebP dan diperkecil saat build.

## Menambah experience

Buat file di `experience/`, misalnya `experience/06-nama.md`:

```md
---
order: 6                  # urutan di list (1 = paling atas), harus unik
org: Nama organisasi / perusahaan
place: Surabaya
role: Peran
type: Internship          # Internship | Organization | Training | Event
start: Jan 2026
end: Mar 2026
summary: Satu kalimat pencapaian, bahasa Inggris.
logo: ../../assets/experience/nama.png   # opsional, PNG persegi (mis. 256x256); kosong = nomor urut
---
```

## Jawaban chatbot Bayka

Setelah mengubah isi folder ini, jalankan `npm run ingest` supaya Bayka membaca versi terbaru.
`npm run ingest -- --dry` menampilkan potongan yang akan dibaca, tanpa API key.

Fakta tentang dirimu yang tidak tampil di website (preferensi kerja, hobi, cerita di balik project) bisa ditulis
di `knowledge/*.md`, misalnya `knowledge/about-me.md`. Tulis dengan heading `##` per topik. Folder ini hanya dibaca
Bayka, tidak tampil di halaman.


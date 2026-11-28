import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Body markdown tiap file juga dipakai sebagai sumber RAG chatbot (langkah 5). Panduan isi: src/content/README.md
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string(),
        order: z.number().int(),
        category: z.string(),
        summary: z.string(),
        stack: z.array(z.string()).default([]),
        link: z.object({ href: z.url(), label: z.string() }).optional(),
        repo: z.url().optional(),
        // Screenshot di src/assets/projects/, path relatif dari file .md
        image: image().optional(),
        imageAlt: z.string().optional(),
      })
      .refine((data) => !data.image || data.imageAlt, {
        message: 'imageAlt wajib diisi jika image diisi',
        path: ['imageAlt'],
      }),
});

export const experienceTypes = ['Internship', 'Organization', 'Training', 'Event'] as const;

const experience = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/experience' }),
  schema: ({ image }) => z.object({
    order: z.number().int(), // 1 = paling atas
    org: z.string(),
    place: z.string(),
    role: z.string(),
    type: z.enum(experienceTypes),
    start: z.string(), // contoh "Feb 2026"
    end: z.string(),
    summary: z.string(), // bahasa Inggris
    // Logo persegi di src/assets/experience/ (path relatif dari file .md). Kosong = nomor urut.
    logo: image().optional(),
  }),
});

export const collections = { projects, experience };

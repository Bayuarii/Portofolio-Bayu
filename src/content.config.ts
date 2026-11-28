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

export const experienceTypes = ['education', 'organization', 'work', 'committee', 'research'] as const;

const experience = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/experience' }),
  schema: z.object({
    order: z.number().int(),
    org: z.string(),
    role: z.string(),
    year: z.string(),
    type: z.enum(experienceTypes),
    place: z.string().optional(),
    // Contoh: internship, part-time. Ditampilkan bersama place jika summary kosong.
    employment: z.string().optional(),
    summary: z.string().optional(),
  }),
});

export const collections = { projects, experience };

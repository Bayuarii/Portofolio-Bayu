import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Body markdown tiap file juga dipakai sebagai sumber RAG chatbot (langkah 5).
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    order: z.number().int(),
    category: z.string(),
    summary: z.string(),
    stack: z.array(z.string()).default([]),
    link: z.object({ href: z.url(), label: z.string() }).optional(),
  }),
});

const experience = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/experience' }),
  schema: z.object({
    order: z.number().int(),
    org: z.string(),
    role: z.string(),
    year: z.string(),
    place: z.string().optional(),
    type: z.string().optional(),
    summary: z.string().optional(),
  }),
});

export const collections = { projects, experience };

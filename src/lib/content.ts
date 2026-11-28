// Ambil & bentuk data Content Collections untuk komponen (komponen tidak bergantung pada astro:content).
import { getCollection } from 'astro:content';
import type { ProjectCard } from '@/components/ProjectRail.vue';
import type { ExperienceItem } from '@/components/ExperienceList.vue';

export async function getProjects(): Promise<ProjectCard[]> {
  const entries = await getCollection('projects');
  return entries
    .sort((a, b) => a.data.order - b.data.order)
    .map(({ id, data }) => ({
      id,
      title: data.title,
      category: data.category,
      summary: data.summary,
      stack: data.stack,
      link: data.link,
    }));
}

export async function getExperience(): Promise<ExperienceItem[]> {
  const entries = await getCollection('experience');
  return entries
    .sort((a, b) => a.data.order - b.data.order)
    .map(({ id, data }) => ({
      id,
      org: data.org,
      role: data.role,
      year: data.year,
      // Item tanpa ringkasan menampilkan "kota, jenis" seperti di desain
      description: data.summary ?? [data.place, data.type].filter(Boolean).join(', '),
    }));
}

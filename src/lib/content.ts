// Ambil & bentuk data Content Collections untuk komponen (komponen tidak bergantung pada astro:content).
import { getCollection, type CollectionEntry } from 'astro:content';
import { getImage } from 'astro:assets';
import type { ProjectCard } from '@/components/ProjectRail.vue';
import type { ExperienceItem } from '@/components/ExperienceList.vue';

/** Urutkan berdasarkan `order` dan gagalkan build jika ada nilai `order` yang dobel. */
function sortByOrder<T extends CollectionEntry<'projects' | 'experience'>>(entries: T[], collection: string): T[] {
  const seen = new Map<number, string>();
  for (const { id, data } of entries) {
    const other = seen.get(data.order);
    if (other) throw new Error(`[${collection}] order ${data.order} dipakai dua kali: ${other} dan ${id}`);
    seen.set(data.order, id);
  }
  return [...entries].sort((a, b) => a.data.order - b.data.order);
}

export async function getProjects(): Promise<ProjectCard[]> {
  const entries = sortByOrder(await getCollection('projects'), 'projects');
  return Promise.all(
    entries.map(async ({ id, data }) => ({
      id,
      title: data.title,
      category: data.category,
      summary: data.summary,
      stack: data.stack,
      link: data.link,
      repo: data.repo,
      // Lebar 2x kartu (420px) untuk layar retina
      image:
        data.image && data.imageAlt
          ? {
              src: (await getImage({ src: data.image, width: 840, format: 'webp' })).src,
              alt: data.imageAlt,
            }
          : undefined,
    })),
  );
}

export async function getExperience(): Promise<ExperienceItem[]> {
  const entries = sortByOrder(await getCollection('experience'), 'experience');
  return Promise.all(entries.map(async ({ id, data }) => ({
    id,
    meta: `${data.org}, ${data.place}`,
    period: `${data.start} – ${data.end}`,
    role: data.role,
    summary: data.summary,
    // Tampil 46px; 3x supaya tajam di layar HiDPI
    logo: data.logo
      ? { src: (await getImage({ src: data.logo, width: 144, height: 144, format: 'webp' })).src, alt: `${data.org} logo` }
      : undefined,
  })));
}

<script setup lang="ts">
export interface ProjectCard {
  id: string;
  title: string;
  category: string;
  summary: string;
  stack: string[];
  link?: { href: string; label: string };
  image?: { src: string; alt: string };
}

defineProps<{ projects: ProjectCard[]; moreCount: number; githubUrl: string }>();
</script>

<template>
  <section id="work" class="pt-10 pb-[120px]">
    <div class="container-page mb-10 flex flex-wrap items-end justify-between gap-4">
      <h2 class="h-section">
        <span class="display">Selected</span> <span class="accent text-accent-serif">work</span>
      </h2>
      <p class="m-0 flex items-center gap-2.5 font-medium text-text-2" data-reveal>
        Scroll sideways
        <svg width="40" height="14" viewBox="0 0 40 14" fill="none" stroke="var(--accent-serif)" stroke-width="2" aria-hidden="true">
          <path d="M0 7h36M30 1l6 6-6 6" />
        </svg>
      </p>
    </div>

    <!-- tabindex agar rel bisa digeser dengan keyboard. Roda mouse di atas rel: scripts/motion/rail-wheel.ts -->
    <div class="rail scrollbar-thin" data-rail role="region" aria-label="Projects" tabindex="0">
      <article
        v-for="p in projects"
        :key="p.id"
        class="card lift flex shrink-0 snap-start flex-col overflow-hidden rounded-[28px] border border-line bg-surface-2"
        data-card
      >
        <div class="h-[220px] shrink-0 bg-forest px-6 pt-6 lg:h-[300px]">
          <div class="h-full overflow-hidden rounded-t-xl bg-surface-2">
            <div class="flex h-[26px] items-center gap-1.5 bg-(--frame-bar) px-2.5" aria-hidden="true">
              <span v-for="n in 3" :key="n" class="size-2 rounded-full bg-(--frame-dot)" />
            </div>
            <img
              v-if="p.image"
              :src="p.image.src"
              :alt="p.image.alt"
              loading="lazy"
              decoding="async"
              class="h-[calc(100%-26px)] w-full object-cover object-top"
            />
            <!-- TODO: screenshot project (lihat src/content/README.md) -->
            <div v-else class="flex h-[calc(100%-26px)] items-center justify-center text-[13px] text-label">
              TODO: screenshot of {{ p.title }}
            </div>
          </div>
        </div>
        <div class="flex flex-1 flex-col gap-2 p-7">
          <p class="m-0 text-[13px] font-semibold text-label">{{ p.category }}</p>
          <h3 class="m-0 text-[28px] leading-tight font-bold tracking-[-0.02em]">{{ p.title }}</h3>
          <p class="m-0 text-text-2">{{ p.summary }}</p>
          <a v-if="p.link" :href="p.link.href" class="mt-auto inline-flex min-h-11 items-center text-sm font-semibold">
            {{ p.link.label }}
          </a>
          <p v-else-if="p.stack.length" class="mt-auto mb-0 text-[13px] font-medium">{{ p.stack.join(', ') }}</p>
        </div>
      </article>

      <a
        :href="githubUrl"
        class="more flex shrink-0 snap-start flex-col items-center justify-center gap-3 rounded-[28px] border border-dashed border-(--dashed) bg-surface p-6 text-center no-underline"
      >
        <span class="accent text-[56px] leading-none text-accent-serif">+{{ moreCount }}</span>
        <span class="font-semibold">More on GitHub</span>
      </a>
    </div>
  </section>
</template>

<style scoped>
.rail {
  --rail-pad: max(20px, calc((100% - 1136px) / 2));
  display: flex;
  gap: 24px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-padding-inline: var(--rail-pad);
  padding: 8px var(--rail-pad) 28px;
}
.card {
  width: 85vw;
  max-width: 420px;
  height: 520px;
}
.more {
  width: min(280px, 70vw);
  height: 520px;
}
@media (pointer: fine) {
  /* mouse/touchpad: rel digeser halus oleh rail-wheel.ts, snap akan melawan pergeseran itu */
  .rail {
    scroll-snap-type: none;
  }
}
@media (min-width: 1024px) {
  .card {
    width: 420px;
    height: 560px;
  }
  .more {
    height: 560px;
  }
}
</style>

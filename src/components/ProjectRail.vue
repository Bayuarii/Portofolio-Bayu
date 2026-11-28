<script setup lang="ts">
import Icon from './ui/Icon.vue';

export interface ProjectCard {
  id: string;
  title: string;
  category: string;
  summary: string;
  stack: string[];
  link?: { href: string; label: string };
  image?: { src: string; alt: string };
  /** URL repo GitHub; dipakai untuk menghitung "+N more on GitHub". */
  repo?: string;
}

defineProps<{ projects: ProjectCard[]; moreCount: number; githubUrl: string }>();
</script>

<template>
  <section id="work" class="pt-10 pb-[120px]">
    <div class="container-page mb-10">
      <h2 class="h-section">
        <span class="display">Selected</span> <span class="accent text-accent-serif">work</span>
      </h2>
    </div>

    <div class="relative">
      <!-- Panah di kiri/kanan rel, diaktifkan oleh scripts/rail-controls.ts. Tanpa JS: swipe & keyboard. -->
      <button type="button" class="arrow left-3 sm:left-5" aria-controls="project-rail" aria-label="Previous projects" data-rail-prev disabled>
        <Icon name="arrow" :size="20" class="rotate-180" />
      </button>
      <button type="button" class="arrow right-3 sm:right-5" aria-controls="project-rail" aria-label="Next projects" data-rail-next disabled>
        <Icon name="arrow" :size="20" />
      </button>

      <!-- Roda mouse vertikal tidak menggeser rel (halaman tetap turun). Geser: tombol panah, swipe, keyboard. -->
      <div id="project-rail" class="rail" data-rail role="region" aria-label="Projects" tabindex="0">
      <article
        v-for="p in projects"
        :key="p.id"
        class="card lift flex shrink-0 snap-start flex-col overflow-hidden rounded-[28px] border border-line bg-surface-2"
        data-card
      >
        <!-- bingkai hijau 12px: area screenshot lebih luas -->
        <div class="h-[220px] shrink-0 bg-forest px-3 pt-3 lg:h-[300px]">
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
    </div>

    <!-- Garis progres, bisa diseret/diklik (rail-controls.ts). Area sentuh 24px, garis terlihat 4px.
         aria-hidden: pengguna keyboard memakai fokus rel + panah. -->
    <div class="px-5 sm:px-8" aria-hidden="true">
      <div class="track group relative cursor-pointer py-2.5" data-rail-track>
        <div class="relative h-1 rounded-full bg-line transition-[height] group-hover:h-1.5">
          <div class="absolute inset-y-0 left-0 w-1/4 cursor-grab rounded-full bg-accent-serif" data-rail-thumb />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.rail {
  --rail-pad: 20px; /* kartu pertama dekat tepi kiri layar */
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
@media (min-width: 640px) {
  .rail {
    --rail-pad: 32px;
  }
}
.rail {
  scrollbar-width: none; /* diganti garis progres di bawah rel */
}
.rail::-webkit-scrollbar {
  display: none;
}
.track {
  touch-action: none; /* seret di HP tidak ikut menggulir halaman */
}
.track.is-dragging [data-rail-thumb] {
  cursor: grabbing;
}
.arrow {
  position: absolute;
  top: calc(50% - 10px); /* tengah kartu (rel punya padding bawah 28px) */
  z-index: 2;
  translate: 0 -50%;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--surface-2);
  color: var(--text);
  box-shadow: 0 2px 10px rgb(0 0 0 / 0.08);
  cursor: pointer;
  transition:
    border-color 0.3s,
    opacity 0.3s,
    background-color 0.3s;
}
.arrow:hover:not(:disabled) {
  border-color: var(--hover-border);
}
/* Di ujung rel panahnya disembunyikan, supaya tidak menutupi kartu tanpa guna */
.arrow:disabled {
  opacity: 0;
  pointer-events: none;
}
/* HP: geser dengan jari, panah tidak menutupi kartu */
@media (pointer: coarse) {
  .arrow {
    display: none;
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

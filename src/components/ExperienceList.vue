<script setup lang="ts">
export interface ExperienceItem {
  id: string;
  org: string;
  role: string;
  year: string;
  description: string;
}

defineProps<{ items: ExperienceItem[] }>();
</script>

<template>
  <section id="experience" class="relative overflow-hidden px-5 pt-10 pb-[140px] sm:px-8">
    <div class="dots deco inset-0" aria-hidden="true" data-dots />

    <div class="relative z-10 mx-auto flex max-w-[1136px] flex-col gap-10 lg:flex-row lg:items-center lg:gap-16">
      <div class="min-w-0 lg:basis-[380px]">
        <h2 class="accent m-0 text-[clamp(56px,6vw,88px)] leading-none">Experience</h2>
        <p class="mt-4 mb-0 max-w-[300px] bg-(--bg-glass) text-text-2" data-reveal="lines">
          Campus, research and the work in between. Scroll inside the list, each one comes into focus.
        </p>
      </div>

      <div class="relative min-w-0 rounded-[28px] border border-line bg-surface-2 pr-3 pl-5 sm:pl-9 lg:flex-1" data-reveal>
        <!-- Tinggi ~3 item. Fokus item tengah diatur scripts/motion/experience-focus.ts -->
        <ol class="list scrollbar-thin" role="list" aria-label="Experience" tabindex="0" data-lenis-prevent data-focus-list>
          <li
            v-for="(item, i) in items"
            :key="item.id"
            class="flex snap-center gap-4 border-b border-dashed border-line py-6 last:border-b-0 sm:gap-6"
          >
            <span
              class="flex size-[46px] flex-none items-center justify-center rounded-full border-2 border-line bg-surface-2 font-bold text-label"
              aria-hidden="true"
              data-dot
              >{{ i + 1 }}</span
            >
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center justify-between gap-3">
                <p class="m-0 text-[15px] font-semibold text-label">{{ item.org }}</p>
                <span class="rounded-full border border-line px-3 py-1 text-[13px] font-medium">{{ item.year }}</span>
              </div>
              <h3 class="my-1 text-[clamp(22px,2.4vw,26px)] leading-snug font-bold tracking-[-0.02em]">{{ item.role }}</h3>
              <p class="m-0 text-text-2">{{ item.description }}</p>
            </div>
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>

<style scoped>
.dots {
  background-image: radial-gradient(var(--dot-pattern) 1.4px, transparent 1.4px);
  background-size: 24px 24px;
  opacity: 0.7;
}
.list {
  position: relative; /* acuan offsetTop item untuk experience-focus.ts */
  height: 480px;
  margin: 0;
  padding: 40px 24px 40px 0;
  overflow-y: auto;
  scroll-snap-type: y proximity;
  box-sizing: border-box;
  /* fade atas-bawah: menandakan isi bisa di-scroll */
  -webkit-mask-image: linear-gradient(transparent, #000 12%, #000 88%, transparent);
  mask-image: linear-gradient(transparent, #000 12%, #000 88%, transparent);
}

/* Aktif hanya jika JS memasang .js-focus; tanpa JS semua item terlihat penuh */
.js-focus li {
  opacity: 0.3;
  transition: opacity 0.4s;
}
.js-focus li[data-active] {
  opacity: 1;
}
[data-dot] {
  transition:
    background-color 0.4s,
    border-color 0.4s,
    color 0.4s;
}
.js-focus li[data-active] [data-dot] {
  background: var(--forest);
  border-color: var(--forest);
  color: #fff;
}
</style>

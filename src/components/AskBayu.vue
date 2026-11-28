<script setup lang="ts">
import Icon from './ui/Icon.vue';
import type { MulticolorLogo } from '@/data/site';

export interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

defineProps<{ chips: readonly string[]; whatsapp: string | null; whatsappLogo: MulticolorLogo }>();

// TODO: langkah 5 ganti percakapan contoh dengan state chat sungguhan + streaming dari /api/chat.
const messages: ChatMessage[] = [
  { role: 'user', text: 'Has Bayu worked with Laravel?' },
  {
    role: 'assistant',
    text: 'Yes. PromptLab is a Laravel 12 API with Sanctum auth and a Vue 3 frontend on PostgreSQL. He also built a CRUD app for a laundry business in PHP. Want the GitHub links?',
  },
  { role: 'user', text: 'And what is his thesis about?' },
];
</script>

<template>
  <div class="mx-auto mt-14 max-w-[960px] overflow-hidden rounded-[32px] bg-surface-2 text-text" data-reveal>
    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-(--chat-line) px-5 py-5 sm:px-7">
      <div class="flex items-center gap-3">
        <span class="flex size-11 items-center justify-center rounded-full bg-forest text-lg font-bold text-lime" aria-hidden="true">B</span>
        <div>
          <p class="m-0 leading-tight font-bold">Ask Bayu</p>
          <p class="m-0 flex items-center gap-1.5 text-[13px] leading-tight text-text-2">
            <span class="size-[7px] rounded-full bg-label" aria-hidden="true" />AI assistant, answers from my portfolio
          </p>
        </div>
      </div>
      <a
        v-if="whatsapp"
        :href="whatsapp"
        class="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold no-underline"
      >
        <!-- SVG logo dibuat saat build dari @iconify-json/logos, bukan input pengguna -->
        <svg width="18" height="18" :viewBox="whatsappLogo.viewBox" aria-hidden="true" focusable="false" v-html="whatsappLogo.body" />
        Talk to the real Bayu
      </a>
    </div>

    <div class="flex flex-col gap-3.5 bg-(--chat-bg) p-5 leading-[1.55] sm:p-7" aria-live="polite">
      <p
        v-for="(m, i) in messages"
        :key="i"
        class="m-0 px-[18px] py-3"
        :class="
          m.role === 'user'
            ? 'max-w-[85%] self-end rounded-[22px_22px_6px_22px] bg-forest text-white sm:max-w-[70%]'
            : 'max-w-[90%] self-start rounded-[22px_22px_22px_6px] border border-line bg-surface sm:max-w-[75%]'
        "
      >
        {{ m.text }}
      </p>
      <div
        class="flex gap-1.5 self-start rounded-[22px_22px_22px_6px] border border-line bg-surface px-5 py-4"
        role="status"
        aria-label="Assistant is typing"
      >
        <span v-for="n in 3" :key="n" class="size-2 rounded-full bg-accent-serif" data-typing />
      </div>

      <ul role="list" data-stagger class="chips -mx-5 mt-2 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        <li v-for="chip in chips" :key="chip" class="shrink-0">
          <button
            type="button"
            class="min-h-11 rounded-full border border-line bg-surface-2 px-4 text-sm whitespace-nowrap text-text"
          >
            {{ chip }}
          </button>
        </li>
      </ul>
    </div>

    <!-- TODO: langkah 5 sambungkan submit ke /api/chat -->
    <form class="flex gap-2.5 border-t border-(--chat-line) px-4 py-4 sm:px-5" @submit.prevent>
      <label for="ask-input" class="sr-only">Your question</label>
      <input
        id="ask-input"
        maxlength="500"
        placeholder="Ask about my projects, skills or availability"
        class="min-w-0 flex-1 rounded-full border border-line bg-surface-2 px-5 py-3.5 text-base text-text placeholder:text-text-2"
      />
      <button
        type="submit"
        aria-label="Send"
        class="flex size-[52px] flex-none items-center justify-center rounded-full bg-forest text-lime"
      >
        <Icon name="arrow" :size="20" />
      </button>
    </form>
  </div>
</template>

<style scoped>
.chips {
  scrollbar-width: none;
}
</style>

<script setup lang="ts">
import { computed, nextTick, reactive, ref } from 'vue';
import Icon from './ui/Icon.vue';
import type { MulticolorLogo } from '@/data/site';

export interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  error?: boolean;
}

defineProps<{ chips: readonly string[]; whatsapp: string | null; whatsappLogo: MulticolorLogo }>();

const MAX_LENGTH = 500; // sama dengan batas di /api/chat
const HISTORY_SIZE = 6; // pesan terakhir yang ikut dikirim sebagai konteks percakapan
const GREETING: ChatMessage = {
  role: 'assistant',
  text: "Hi, I'm Bayka, Bayu's AI assistant. Ask me about his projects, skills or experience.",
};

const messages = ref<ChatMessage[]>([GREETING]);
const draft = ref('');
const pending = ref(false);
const announcement = ref(''); // jawaban lengkap untuk pembaca layar, diumumkan sekali setelah selesai
const list = ref<HTMLElement | null>(null);
let controller: AbortController | null = null;

const lastMessage = computed(() => messages.value[messages.value.length - 1]);
const typing = computed(() => pending.value && lastMessage.value.role === 'assistant' && !lastMessage.value.text);

async function scrollToBottom() {
  await nextTick();
  list.value?.scrollTo({ top: list.value.scrollHeight });
}

async function send(question: string) {
  const text = question.trim().slice(0, MAX_LENGTH);
  if (!text || pending.value) return;

  const history = messages.value
    .slice(1) // tanpa sapaan pembuka
    .filter((m) => !m.error && m.text)
    .slice(-HISTORY_SIZE)
    .map((m) => ({ role: m.role, content: m.text }));
  messages.value.push({ role: 'user', text });
  messages.value.push({ role: 'assistant', text: '' });
  // Ambil versi reaktif dari array, supaya perubahan teks saat streaming ikut tampil
  const reply = messages.value[messages.value.length - 1];
  draft.value = '';
  pending.value = true;
  announcement.value = '';
  controller = new AbortController();
  void scrollToBottom();

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ question: text, history }),
      signal: controller.signal,
    });
    if (!res.ok || !res.body) {
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      throw new Error(data?.error ?? "Bayka can't answer right now. Please try again in a moment.");
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      reply.text += decoder.decode(value, { stream: true });
      void scrollToBottom();
    }
  } catch (error) {
    if (controller.signal.aborted) {
      reply.text ||= 'Stopped.';
    } else {
      reply.error = true;
      reply.text = error instanceof TypeError ? 'Bayka is offline right now. Please try again later.' : String((error as Error).message);
    }
  } finally {
    pending.value = false;
    controller = null;
    announcement.value = reply.text;
    void scrollToBottom();
  }
}

function stop() {
  controller?.abort();
}

// Form "Leave your contact": menggantikan kolom pertanyaan selama terbuka.
const leadOpen = ref(false);
const lead = reactive({ name: '', contact: '', message: '', website: '' });
const leadSending = ref(false);
const leadError = ref('');
const leadTrigger = ref<HTMLButtonElement | null>(null);
const leadName = ref<HTMLInputElement | null>(null);

async function openLead() {
  leadOpen.value = true;
  leadError.value = '';
  await nextTick();
  leadName.value?.focus();
}

function closeLead() {
  leadOpen.value = false;
  leadTrigger.value?.focus();
}

async function sendLead() {
  if (leadSending.value) return;
  leadSending.value = true;
  leadError.value = '';
  try {
    const res = await fetch('/api/lead', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(lead),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      throw new Error(data?.error ?? 'Sending failed. Please try WhatsApp or email instead.');
    }
    const text = `Thanks, ${lead.name.trim()}. Bayu got your message and will reply to ${lead.contact.trim()} soon.`;
    messages.value.push({ role: 'assistant', text });
    announcement.value = text;
    Object.assign(lead, { name: '', contact: '', message: '', website: '' });
    closeLead();
    void scrollToBottom();
  } catch (error) {
    leadError.value =
      error instanceof TypeError ? 'You seem to be offline. Please try again.' : String((error as Error).message);
  } finally {
    leadSending.value = false;
  }
}

/** Ubah URL, email, dan path CV di jawaban jadi link. Dirender sebagai teks, bukan HTML. */
const LINK_PATTERN = /(https?:\/\/[^\s)]+|[\w.+-]+@[\w-]+\.[\w.]+|\/cv\/[\w.-]+\.pdf)/g;
function segments(text: string) {
  return text.split(LINK_PATTERN).map((part, i) => {
    if (i % 2 === 0) return { text: part };
    const clean = part.replace(/[.,;:!?]+$/, '');
    const href = clean.includes('@') && !clean.startsWith('http') ? `mailto:${clean}` : clean;
    return { text: clean, href, rest: part.slice(clean.length) };
  });
}
</script>

<template>
  <div class="mx-auto mt-14 max-w-[960px] overflow-hidden rounded-[32px] bg-surface-2 text-text" data-reveal>
    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-(--chat-line) px-5 py-5 sm:px-7">
      <div class="flex items-center gap-3">
        <span class="flex size-11 items-center justify-center rounded-full bg-forest text-lg font-bold text-lime" aria-hidden="true">B</span>
        <div>
          <p class="m-0 leading-tight font-bold">Bayka</p>
          <p class="m-0 flex items-center gap-1.5 text-[13px] leading-tight text-text-2">
            <span class="size-[7px] rounded-full bg-label" aria-hidden="true" />AI assistant, answers from my portfolio
          </p>
        </div>
      </div>
      <div class="flex flex-wrap gap-2">
        <button
          ref="leadTrigger"
          type="button"
          class="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm font-semibold"
          :aria-expanded="leadOpen"
          aria-controls="lead-form"
          @click="leadOpen ? closeLead() : openLead()"
        >
          Leave your contact
        </button>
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
    </div>

    <div class="bg-(--chat-bg)">
      <div
        ref="list"
        class="scrollbar-thin flex max-h-[440px] flex-col gap-3.5 overflow-y-auto p-5 leading-[1.55] sm:p-7"
        role="log"
        aria-label="Conversation with Bayka"
        tabindex="0"
        data-lenis-prevent
      >
        <p
          v-for="(m, i) in messages"
          v-show="m.text"
          :key="i"
          class="m-0 px-[18px] py-3 break-words whitespace-pre-line"
          :class="
            m.role === 'user'
              ? 'max-w-[85%] self-end rounded-[22px_22px_6px_22px] bg-forest text-white sm:max-w-[70%]'
              : [
                  'max-w-[90%] self-start rounded-[22px_22px_22px_6px] border bg-surface sm:max-w-[75%]',
                  m.error ? 'border-accent-serif' : 'border-line',
                ]
          "
        >
          <template v-for="(s, j) in segments(m.text)" :key="j">
            <a v-if="s.href" :href="s.href" class="font-semibold underline" :target="s.href.startsWith('http') ? '_blank' : undefined" rel="noopener">{{ s.text }}</a><template v-if="s.href">{{ s.rest }}</template>
            <template v-else>{{ s.text }}</template>
          </template>
        </p>
        <div
          v-if="typing"
          class="flex gap-1.5 self-start rounded-[22px_22px_22px_6px] border border-line bg-surface px-5 py-4"
          role="status"
          aria-label="Bayka is typing"
        >
          <span v-for="n in 3" :key="n" class="size-2 rounded-full bg-accent-serif" data-typing />
        </div>
      </div>
      <p class="sr-only" aria-live="polite">{{ announcement }}</p>

      <ul role="list" data-stagger class="chips flex gap-2 overflow-x-auto px-5 pb-5 sm:flex-wrap sm:overflow-visible sm:px-7 sm:pb-7">
        <li v-for="chip in chips" :key="chip" class="shrink-0">
          <button
            type="button"
            class="min-h-11 rounded-full border border-line bg-surface-2 px-4 text-sm whitespace-nowrap text-text disabled:opacity-60"
            :disabled="pending"
            @click="send(chip)"
          >
            {{ chip }}
          </button>
        </li>
      </ul>
    </div>

    <form
      v-if="leadOpen"
      id="lead-form"
      class="border-t border-(--chat-line) px-4 pt-4 pb-4 sm:px-5"
      aria-label="Leave your contact for Bayu"
      @submit.prevent="sendLead"
      @keydown.esc="closeLead"
    >
      <p class="mx-2 mt-0 mb-3 text-sm text-text-2">Leave your details and Bayu will get back to you.</p>
      <div class="grid gap-2.5 sm:grid-cols-2">
        <label class="flex flex-col gap-1 text-sm font-semibold">
          Name
          <input ref="leadName" v-model="lead.name" required maxlength="80" autocomplete="name" class="lead-input" />
        </label>
        <label class="flex flex-col gap-1 text-sm font-semibold">
          Email or WhatsApp
          <input v-model="lead.contact" required maxlength="120" autocomplete="email" class="lead-input" />
        </label>
        <label class="flex flex-col gap-1 text-sm font-semibold sm:col-span-2">
          Message
          <textarea v-model="lead.message" required maxlength="1000" rows="3" class="lead-input resize-y" />
        </label>
        <!-- Honeypot: disembunyikan dari manusia dan pembaca layar -->
        <input v-model="lead.website" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" class="hidden" />
      </div>
      <p v-if="leadError" class="mx-2 mt-3 mb-0 text-sm font-semibold text-accent-serif" role="alert">{{ leadError }}</p>
      <div class="mt-3 flex flex-wrap justify-end gap-2.5">
        <button type="button" class="min-h-11 rounded-full border border-line px-5 text-sm font-semibold" @click="closeLead">
          Cancel
        </button>
        <button
          type="submit"
          class="min-h-11 rounded-full bg-btn-bg px-5 text-sm font-semibold text-btn-text disabled:opacity-60"
          :disabled="leadSending"
        >
          {{ leadSending ? 'Sending...' : 'Send to Bayu' }}
        </button>
      </div>
    </form>

    <form v-else class="border-t border-(--chat-line) px-4 pt-4 pb-3 sm:px-5" @submit.prevent="send(draft)">
      <div class="flex gap-2.5">
        <label for="ask-input" class="sr-only">Your question</label>
        <input
          id="ask-input"
          v-model="draft"
          :maxlength="MAX_LENGTH"
          autocomplete="off"
          placeholder="Ask about my projects, skills or availability"
          class="min-w-0 flex-1 rounded-full border border-line bg-surface-2 px-5 py-3.5 text-base text-text placeholder:text-text-2"
        />
        <button
          v-if="pending"
          type="button"
          aria-label="Stop the answer"
          class="flex size-[52px] flex-none items-center justify-center rounded-full border border-forest text-accent-serif"
          @click="stop"
        >
          <span class="size-3.5 rounded-[3px] bg-current" aria-hidden="true" />
        </button>
        <button
          v-else
          type="submit"
          aria-label="Send"
          class="flex size-[52px] flex-none items-center justify-center rounded-full bg-forest text-lime disabled:opacity-60"
          :disabled="!draft.trim()"
        >
          <Icon name="arrow" :size="20" />
        </button>
      </div>
      <p class="mx-2 mt-2 mb-0 flex justify-between gap-3 text-xs text-text-2">
        <span>Bayka can make mistakes. Chats are saved to improve its answers.</span>
        <span v-if="draft.length > MAX_LENGTH - 100" aria-live="polite">{{ draft.length }}/{{ MAX_LENGTH }}</span>
      </p>
    </form>
  </div>
</template>

<style scoped>
.chips {
  scrollbar-width: none;
}
.lead-input {
  border: 1px solid var(--line);
  border-radius: 9999px;
  background: var(--surface-2);
  color: var(--text);
  padding: 12px 18px;
  font: inherit;
  font-weight: 400;
  font-size: 16px; /* 16px supaya iOS tidak zoom saat fokus */
}
textarea.lead-input {
  border-radius: 20px;
}
</style>

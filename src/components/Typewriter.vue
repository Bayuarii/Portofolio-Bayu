<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';

const props = defineProps<{ words: readonly string[] }>();

const TICK_MS = 95;
const HOLD_TICKS = 14; // jeda saat kata sudah lengkap

// SSR & reduced motion: kata pertama utuh, tanpa ketik.
const text = ref(props.words[0] ?? '');
let timer: ReturnType<typeof setInterval> | undefined;

onMounted(() => {
  if (props.words.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let wordIndex = 0;
  let chars = text.value.length;
  let deleting = true; // mulai dengan menghapus kata pertama yang sudah tampil
  let hold = HOLD_TICKS;

  timer = setInterval(() => {
    const word = props.words[wordIndex]!;
    if (hold > 0) {
      hold--;
      return;
    }
    if (!deleting && chars < word.length) {
      chars++;
    } else if (!deleting) {
      deleting = true;
      hold = HOLD_TICKS;
    } else if (chars > 0) {
      chars--;
    } else {
      deleting = false;
      wordIndex = (wordIndex + 1) % props.words.length;
    }
    text.value = props.words[wordIndex]!.slice(0, chars);
  }, TICK_MS);
});

onBeforeUnmount(() => clearInterval(timer));
</script>

<template>
  <!-- Pembaca layar membaca kata statis, bukan tiap huruf yang diketik -->
  <span class="sr-only">{{ words[0] }}</span>
  <span aria-hidden="true">{{ text }}<span class="caret" data-blink>|</span></span>
</template>

<style scoped>
.caret {
  color: var(--forest);
  font-style: normal;
}
</style>

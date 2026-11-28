<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { applyTheme, getActiveTheme, watchSystemTheme, type Theme } from '@/lib/theme';

// Default 'light' saat SSR, disinkronkan di onMounted. Visual digerakkan CSS [data-theme] agar tidak berkedip sebelum hidrasi.
const theme = ref<Theme>('light');
const isDark = computed(() => theme.value === 'dark');
const label = computed(() => (isDark.value ? 'Switch to light mode' : 'Switch to dark mode'));

let unwatch: (() => void) | undefined;

onMounted(() => {
  theme.value = getActiveTheme();
  unwatch = watchSystemTheme((next) => {
    theme.value = next;
    applyTheme(next, false);
  });
});

onBeforeUnmount(() => unwatch?.());

function toggle() {
  theme.value = isDark.value ? 'light' : 'dark';
  applyTheme(theme.value, true);
}
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="isDark"
    :aria-label="label"
    :title="label"
    class="switch"
    @click="toggle"
  >
    <span class="track" aria-hidden="true">
      <span class="idle-icon">
        <svg class="sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
        <svg class="moon" viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" /></svg>
      </span>
      <span class="knob">
        <svg class="sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
        <svg class="moon" viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" /></svg>
      </span>
    </span>
  </button>
</template>

<style scoped>
/* Tombol 66x44 (area sentuh), track visual 66x38 sesuai mockup */
.switch {
  display: inline-flex;
  align-items: center;
  height: 44px;
  padding: 0;
  border: 0;
  background: transparent;
  border-radius: 999px;
  cursor: pointer;
}

.track {
  position: relative;
  display: inline-flex;
  align-items: center;
  width: 66px;
  height: 38px;
  padding: 4px;
  box-sizing: border-box;
  border-radius: 999px;
  background: var(--switch-track);
  border: 1px solid var(--line);
}

.idle-icon {
  position: absolute;
  top: 10px;
  right: 10px;
  display: flex;
  color: var(--switch-idle-icon);
}

.knob {
  width: 28px;
  height: 28px;
  box-sizing: border-box;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--switch-knob);
  border: 1px solid var(--line);
  color: var(--switch-knob-icon);
  transition:
    transform 0.35s cubic-bezier(0.2, 0.7, 0.2, 1),
    background-color 0.3s,
    color 0.3s;
}

svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
}

/* Light: matahari di knob, bulan di track */
.knob .moon,
.idle-icon .sun {
  display: none;
}

/* Dark: knob geser kanan, bulan di knob, matahari di track kiri */
:root[data-theme='dark'] .knob {
  transform: translateX(26px);
  border-color: transparent;
}
:root[data-theme='dark'] .idle-icon {
  right: auto;
  left: 10px;
}
:root[data-theme='dark'] .knob .moon,
:root[data-theme='dark'] .idle-icon .sun {
  display: block;
}
:root[data-theme='dark'] .knob .sun,
:root[data-theme='dark'] .idle-icon .moon {
  display: none;
}
</style>

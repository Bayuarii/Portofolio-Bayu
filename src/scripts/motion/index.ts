// Entry point semua animasi berbasis JS. Dipanggil sekali dari layouts/Base.astro.
import { initExperienceFocus } from './experience-focus';
import { initFabVisibility } from './fab';
import { initOffscreenPause } from './offscreen';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

initFabVisibility();

if (!reducedMotion) {
  // Reduced motion: semua item Experience opacity 1, tanpa efek fokus.
  initExperienceFocus();
}

if (!reducedMotion) {
  // Reload mengembalikan posisi scroll lama; elemen di atasnya lalu dianggap "layar pertama" dan tidak pernah
  // dianimasikan. Mulai dari atas supaya semua reveal tetap jalan (kecuali membuka #anchor).
  if (!location.hash) {
    history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
  }
  initOffscreenPause();
  // GSAP/Lenis/Motion dimuat terpisah agar tidak ikut diunduh bila reduced motion. Ditunda sampai browser
  // senggang supaya tidak menghambat layar pertama (LCP); yang dianimasikan hanya isi di bawah layar pertama.
  const start = () => void import('./scroll').then(({ initScrollAnimations }) => initScrollAnimations());
  if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 1500 });
  else setTimeout(start, 200);
}

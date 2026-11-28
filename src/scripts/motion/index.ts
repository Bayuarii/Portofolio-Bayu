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
  initOffscreenPause();
  // GSAP/Lenis/Motion dimuat terpisah agar tidak ikut diunduh bila reduced motion.
  void import('./scroll').then(({ initScrollAnimations }) => initScrollAnimations());
}

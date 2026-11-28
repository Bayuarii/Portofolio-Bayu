// Entry point semua animasi berbasis JS. Dipanggil sekali dari layouts/Base.astro.
import { initExperienceFocus } from './experience-focus';
import { initFabVisibility } from './fab';
import { initOffscreenPause } from './offscreen';
import { initRailWheel } from './rail-wheel';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Bukan gerakan, jadi tetap aktif saat reduced motion.
initExperienceFocus();
initFabVisibility();
initRailWheel(!reducedMotion); // reduced motion: geser langsung tanpa smoothing

if (!reducedMotion) {
  initOffscreenPause();
  // GSAP/Lenis/Motion dimuat terpisah agar tidak ikut diunduh bila reduced motion.
  void import('./scroll').then(({ initScrollAnimations }) => initScrollAnimations());
}

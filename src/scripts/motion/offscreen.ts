// Jeda animasi CSS di section yang tidak terlihat (lihat .is-offscreen di styles/animations.css).
export function initOffscreenPause(): void {
  const targets = document.querySelectorAll<HTMLElement>('main > section, main > div');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => entry.target.classList.toggle('is-offscreen', !entry.isIntersecting));
    },
    { rootMargin: '200px 0px' },
  );
  targets.forEach((target) => observer.observe(target));
}

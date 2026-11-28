// Tombol melayang "Ask Bayu" disembunyikan saat section #ask sedang terlihat.
export function initFabVisibility(): void {
  const fab = document.querySelector<HTMLElement>('[data-fab]');
  const ask = document.getElementById('ask');
  if (!fab || !ask) return;

  new IntersectionObserver(
    ([entry]) => {
      const hidden = entry?.isIntersecting ?? false;
      fab.toggleAttribute('data-hidden', hidden);
      fab.toggleAttribute('inert', hidden); // tidak bisa difokus saat tersembunyi
    },
    { threshold: 0.15 },
  ).observe(ask);
}

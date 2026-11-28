// Rel Selected work: tombol panah + garis progres. Roda mouse vertikal sengaja tidak dipakai,
// supaya scroll halaman tidak tertahan saat kursor ada di atas kartu.
export function initRailControls(): void {
  const rail = document.querySelector<HTMLElement>('[data-rail]');
  const prev = document.querySelector<HTMLButtonElement>('[data-rail-prev]');
  const next = document.querySelector<HTMLButtonElement>('[data-rail-next]');
  const thumb = document.querySelector<HTMLElement>('[data-rail-thumb]');
  if (!rail || !prev || !next || !thumb) return;

  const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const max = () => rail.scrollWidth - rail.clientWidth;

  // Satu langkah = lebar satu kartu + gap
  const stepSize = () => {
    const card = rail.firstElementChild as HTMLElement | null;
    const gap = parseFloat(getComputedStyle(rail).columnGap) || 0;
    return card ? card.offsetWidth + gap : rail.clientWidth * 0.8;
  };

  const update = () => {
    const limit = max();
    const ratio = limit > 0 ? rail.scrollLeft / limit : 0;
    const visible = rail.clientWidth / rail.scrollWidth;
    thumb.style.width = `${visible * 100}%`;
    thumb.style.transform = `translateX(${(ratio * (1 - visible) * 100) / visible}%)`;
    prev.disabled = rail.scrollLeft <= 2;
    next.disabled = rail.scrollLeft >= limit - 2;
  };

  const go = (direction: 1 | -1) =>
    rail.scrollBy({ left: direction * stepSize(), behavior: smooth ? 'smooth' : 'auto' });

  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  rail.addEventListener('scroll', update, { passive: true });
  new ResizeObserver(update).observe(rail);
  update();
}

// Rel Selected work: tombol panah + garis progres yang bisa diseret/diklik. Roda mouse vertikal sengaja
// tidak dipakai, supaya scroll halaman tidak tertahan saat kursor ada di atas kartu.
export function initRailControls(): void {
  const rail = document.querySelector<HTMLElement>('[data-rail]');
  const prev = document.querySelector<HTMLButtonElement>('[data-rail-prev]');
  const next = document.querySelector<HTMLButtonElement>('[data-rail-next]');
  const thumb = document.querySelector<HTMLElement>('[data-rail-thumb]');
  const track = document.querySelector<HTMLElement>('[data-rail-track]');
  if (!rail || !prev || !next || !thumb || !track) return;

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

  // Seret thumb, atau klik garis untuk melompat (thumb dipusatkan ke titik klik lalu bisa langsung diseret).
  let grabOffset = 0;
  const scrollToPointer = (clientX: number) => {
    const bar = thumb.parentElement!.getBoundingClientRect();
    const free = bar.width - thumb.offsetWidth;
    const ratio = free > 0 ? (clientX - bar.left - grabOffset) / free : 0;
    rail.scrollLeft = Math.min(Math.max(ratio, 0), 1) * max();
  };

  track.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    const thumbBox = thumb.getBoundingClientRect();
    const onThumb = event.clientX >= thumbBox.left && event.clientX <= thumbBox.right;
    grabOffset = onThumb ? event.clientX - thumbBox.left : thumb.offsetWidth / 2;
    rail.style.scrollSnapType = 'none'; // snap melawan posisi seret
    track.classList.add('is-dragging');
    track.setPointerCapture(event.pointerId);
    scrollToPointer(event.clientX);
    event.preventDefault();
  });
  track.addEventListener('pointermove', (event) => {
    if (track.hasPointerCapture(event.pointerId)) scrollToPointer(event.clientX);
  });
  const endDrag = (event: PointerEvent) => {
    if (!track.hasPointerCapture(event.pointerId)) return;
    track.releasePointerCapture(event.pointerId);
    track.classList.remove('is-dragging');
    rail.style.scrollSnapType = ''; // kembali ke snap per kartu
  };
  track.addEventListener('pointerup', endDrag);
  track.addEventListener('pointercancel', endDrag);

  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  rail.addEventListener('scroll', update, { passive: true });
  new ResizeObserver(update).observe(rail);
  update();
}

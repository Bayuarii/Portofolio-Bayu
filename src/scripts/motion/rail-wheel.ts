// Rel Selected work: roda mouse / touchpad di atas kartu menggeser rel ke samping.
// Di luar rel, atau saat rel sudah mentok di ujung, halaman scroll seperti biasa.
export function initRailWheel(smooth: boolean): void {
  const rail = document.querySelector<HTMLElement>('[data-rail]');
  if (!rail) return;

  const max = () => rail.scrollWidth - rail.clientWidth;
  let target = rail.scrollLeft;
  let frame = 0;

  const step = () => {
    const diff = target - rail.scrollLeft;
    if (Math.abs(diff) < 0.5) {
      rail.scrollLeft = target;
      frame = 0;
      return;
    }
    rail.scrollLeft += diff * 0.18;
    frame = requestAnimationFrame(step);
  };

  // Geser native (swipe horizontal touchpad, keyboard, scrollbar) menyelaraskan target.
  rail.addEventListener('scroll', () => {
    if (!frame) target = rail.scrollLeft;
  }, { passive: true });

  rail.addEventListener(
    'wheel',
    (event) => {
      // Gerakan yang sudah horizontal dibiarkan native.
      if (Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;

      const delta = event.deltaMode === 1 ? event.deltaY * 40 : event.deltaY; // mode baris -> px
      const atStart = target <= 1 && delta < 0;
      const atEnd = target >= max() - 1 && delta > 0;
      if (atStart || atEnd) return; // serahkan ke scroll halaman

      event.preventDefault();
      event.stopPropagation(); // jangan sampai ke Lenis di window
      target = Math.min(Math.max(target + delta, 0), max());

      if (!smooth) {
        rail.scrollLeft = target;
        return;
      }
      if (!frame) frame = requestAnimationFrame(step);
    },
    { passive: false },
  );
}

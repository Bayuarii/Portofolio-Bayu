// Item Experience yang paling dekat ke tengah bingkai diberi [data-active].
// Di ujung atas/bawah list, item pertama/terakhir yang aktif (keduanya tak pernah bisa sampai tengah).
export function initExperienceFocus(): void {
  const list = document.querySelector<HTMLElement>('[data-focus-list]');
  if (!list) return;

  const items = [...list.querySelectorAll<HTMLElement>(':scope > li')];
  if (items.length === 0) return;

  const pickActive = (): HTMLElement => {
    const maxScroll = list.scrollHeight - list.clientHeight;
    if (list.scrollTop <= 2) return items[0]!;
    if (list.scrollTop >= maxScroll - 2) return items[items.length - 1]!;

    const center = list.scrollTop + list.clientHeight / 2;
    let best = items[0]!;
    let bestDistance = Infinity;
    for (const item of items) {
      const distance = Math.abs(item.offsetTop + item.offsetHeight / 2 - center);
      if (distance < bestDistance) {
        best = item;
        bestDistance = distance;
      }
    }
    return best;
  };

  let frame = 0;
  const update = () => {
    frame = 0;
    const active = pickActive();
    items.forEach((item) => item.toggleAttribute('data-active', item === active));
  };

  list.classList.add('js-focus');
  update();
  list.addEventListener(
    'scroll',
    () => {
      if (!frame) frame = requestAnimationFrame(update);
    },
    { passive: true },
  );
}

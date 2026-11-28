// Lenis + GSAP ScrollTrigger + Motion. Hanya dimuat bila pengguna tidak meminta reduced motion.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { animate, inView } from 'motion';

gsap.registerPlugin(ScrollTrigger, SplitText);

const NAV_OFFSET = -96; // tinggi nav sticky, sama dengan scroll-padding-top di global.css

function initSmoothScroll(): void {
  const lenis = new Lenis({ lerp: 0.1, anchors: { offset: NAV_OFFSET } });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

/** Judul section muncul per kata. */
function initSplitHeadings(): void {
  document.querySelectorAll<HTMLElement>('main h2').forEach((heading) => {
    SplitText.create(heading, {
      type: 'words',
      autoSplit: true, // split ulang setelah font termuat / resize
      onSplit: (self) =>
        gsap.from(self.words, {
          yPercent: 60,
          opacity: 0,
          stagger: 0.08,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: heading, start: 'top 80%', once: true },
        }),
    });
  });
}

/** Kartu masuk dengan spring saat terlihat. Hover diatur CSS (.lift). */
function initCards(): void {
  // Hanya kartu yang belum terlihat yang disembunyikan & dianimasikan, supaya layar pertama tidak berkedip.
  const cards = [...document.querySelectorAll<HTMLElement>('[data-card]')].filter(
    (card) => card.getBoundingClientRect().top > window.innerHeight,
  );
  cards.forEach((card) => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(24px)';
  });
  inView(
    cards,
    (card) => {
      animate(card, { opacity: 1, y: [24, 0] }, { type: 'spring', stiffness: 140, damping: 20 });
    },
    { amount: 0.2 },
  );
}

/** Desktop: section Work di-pin, scroll vertikal menggeser rel ke kiri. */
function initRailPin(): void {
  const section = document.querySelector<HTMLElement>('[data-rail-section]');
  const rail = section?.querySelector<HTMLElement>('[data-rail]');
  if (!section || !rail) return;

  gsap.matchMedia().add('(min-width: 1024px)', () => {
    const distance = () => rail.scrollWidth - rail.clientWidth;
    rail.classList.add('is-pinned');
    gsap.to(rail, {
      scrollLeft: distance,
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top 64px', // berhenti tepat di bawah nav sticky
        end: () => `+=${distance()}`,
        pin: true,
        scrub: 0.5,
        invalidateOnRefresh: true,
      },
    });
    // dipanggil otomatis saat media query tidak cocok lagi
    return () => rail.classList.remove('is-pinned');
  });
}

export function initScrollAnimations(): void {
  initSmoothScroll();
  initSplitHeadings();
  initCards();
  initRailPin();
}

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

/** Elemen di bawah layar pertama. Hanya ini yang disembunyikan dulu, supaya layar pertama tidak berkedip. */
const belowFold = (el: Element) => el.getBoundingClientRect().top > window.innerHeight;

/** Kartu masuk dengan spring saat terlihat. Hover diatur CSS (.lift). */
function initCards(): void {
  const cards = [...document.querySelectorAll<HTMLElement>('[data-card]')].filter(belowFold);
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

/** Paragraf, bingkai, tombol: naik + muncul, berurutan bila masuk layar bersamaan. */
function initReveals(): void {
  const elements = [...document.querySelectorAll<HTMLElement>('[data-reveal]')].filter(belowFold);
  gsap.set(elements, { opacity: 0, y: 28 });
  ScrollTrigger.batch(elements, {
    start: 'top 88%',
    once: true,
    onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1 }),
  });
}

/** Angka statistik menghitung naik dari 0. Nilai asli tetap ada di teks sr-only. */
function initCountUp(): void {
  document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
    const match = el.textContent?.trim().match(/^(\d+)(.*)$/);
    if (!match) return;
    const target = Number(match[1]);
    const suffix = match[2] ?? '';
    const counter = { value: 0 };
    el.textContent = `0${suffix}`;
    gsap.to(counter, {
      value: target,
      duration: 1.6,
      ease: 'power2.out',
      snap: { value: 1 },
      onUpdate: () => {
        el.textContent = `${counter.value}${suffix}`;
      },
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  });
}

/** Latar yang bergerak mengikuti scroll: parallax, geser horizontal, zoom, buka foto. */
function initScrubbedBackgrounds(): void {
  const scrub = (trigger: Element, start = 'top bottom') => ({ trigger, start, end: 'bottom top', scrub: true });

  document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
    gsap.to(el, { yPercent: Number(el.dataset.parallax), ease: 'none', scrollTrigger: scrub(el.parentElement!, 'top top') });
  });
  document.querySelectorAll<HTMLElement>('[data-parallax-x]').forEach((el) => {
    gsap.to(el, { x: Number(el.dataset.parallaxX), ease: 'none', scrollTrigger: scrub(el.parentElement!) });
  });
  // Wrapper terpisah dari svg yang berputar, supaya transform tidak saling menimpa
  document.querySelectorAll<HTMLElement>('[data-zoom]').forEach((el) => {
    gsap.fromTo(el, { scale: 0.8 }, { scale: 1.1, ease: 'none', scrollTrigger: scrub(el.parentElement!) });
  });
  document.querySelectorAll<HTMLElement>('[data-clip-reveal]').forEach((el) => {
    gsap.fromTo(
      el,
      { clipPath: 'inset(14% 14% 14% 14% round 28px)' },
      {
        clipPath: 'inset(0% 0% 0% 0% round 28px)',
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 45%', scrub: true },
      },
    );
  });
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
  // Pin dibuat paling awal: spacer-nya menggeser posisi semua trigger di bawahnya.
  initRailPin();
  initSplitHeadings();
  initCards();
  initReveals();
  initCountUp();
  initScrubbedBackgrounds();
}

// Lenis + GSAP ScrollTrigger + Motion. Hanya dimuat bila pengguna tidak meminta reduced motion.
//
// Kaidah yang dipakai di semua animasi scroll:
// - sekali jalan (once), saat elemen mulai masuk layar (start 'top 85%')
// - durasi 0.6-1s, ease-out; jarak gerak kecil (24px HP, 40px desktop)
// - elemen yang masuk bersamaan diberi stagger pendek
// - isi layar pertama tidak disembunyikan (tidak ada kedip saat load)
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { animate, inView } from 'motion';

gsap.registerPlugin(ScrollTrigger, SplitText);

const NAV_OFFSET = -96; // tinggi nav sticky, sama dengan scroll-padding-top di global.css
const START = 'top 85%';
const EASE = 'power3.out';
const isDesktop = () => window.matchMedia('(min-width: 1024px)').matches;
const distance = () => (isDesktop() ? 40 : 24);

/** Elemen di bawah layar pertama. Hanya ini yang disembunyikan dulu, supaya layar pertama tidak berkedip. */
const belowFold = (el: Element) => el.getBoundingClientRect().top > window.innerHeight * 0.9;

/**
 * Siapkan animasi sekali, saat elemen mendekati layar (1.5x tinggi layar), bukan semuanya saat load.
 * SplitText butuh layout per elemen; mengerjakan semua judul sekaligus memblokir HP lambat lebih dari 1 detik
 * dan memaksa layout section yang seharusnya dilewati `content-visibility`.
 */
function whenNear(elements: Iterable<Element>, setup: (el: HTMLElement, entry: IntersectionObserverEntry) => void): void {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        setup(entry.target as HTMLElement, entry);
      }
    },
    { rootMargin: '0px 0px 50% 0px' },
  );
  for (const el of elements) observer.observe(el);
}

function initSmoothScroll(): void {
  const lenis = new Lenis({ lerp: 0.1, anchors: { offset: NAV_OFFSET } });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

/**
 * Posisi trigger dihitung saat init. Bila tinggi halaman berubah sesudahnya (font termuat, island Vue,
 * resize), hitung ulang supaya animasi tidak jalan terlalu awal/terlambat.
 */
function keepTriggersInSync(): void {
  void document.fonts.ready.then(() => ScrollTrigger.refresh());
  let timer = 0;
  let lastHeight = document.body.scrollHeight;
  new ResizeObserver(() => {
    const height = document.body.scrollHeight;
    if (Math.abs(height - lastHeight) < 2) return;
    lastHeight = height;
    clearTimeout(timer);
    timer = window.setTimeout(() => ScrollTrigger.refresh(), 200);
  }).observe(document.body);
}

/** Judul section: kata naik dari balik garis (mask), berurutan. */
function initHeadings(): void {
  whenNear(document.querySelectorAll('main h2'), (heading) => {
    SplitText.create(heading, {
      type: 'words',
      mask: 'words',
      autoSplit: true, // split ulang setelah font termuat / resize
      onSplit: (self) => {
        // Mask memotong apa pun di luar kotak baris; beri ruang supaya ekor huruf (g, p, j) tidak terpotong.
        gsap.set(self.masks, { paddingBottom: '0.18em', marginBottom: '-0.18em' });
        return gsap.from(self.words, {
          yPercent: 110,
          duration: 0.9,
          stagger: 0.07,
          ease: 'expo.out',
          scrollTrigger: { trigger: heading, start: START, once: true },
        });
      },
    });
  });
}

/** Paragraf: baris demi baris naik dari balik garis. */
function initParagraphs(): void {
  whenNear(document.querySelectorAll('[data-reveal="lines"]'), (paragraph) => {
    SplitText.create(paragraph, {
      type: 'lines',
      mask: 'lines',
      autoSplit: true,
      // Teks tetap utuh dan berurutan di DOM; aria-label di <p> tidak diizinkan (Lighthouse a11y).
      aria: 'none',
      onSplit: (self) =>
        gsap.from(self.lines, {
          yPercent: 100,
          opacity: 0,
          duration: 0.8,
          stagger: 0.08,
          ease: EASE,
          scrollTrigger: { trigger: paragraph, start: START, once: true },
        }),
    });
  });
}

/** Blok (bingkai, tombol, email): naik + muncul, berurutan bila masuk bersamaan. */
function initBlocks(): void {
  const blocks = [...document.querySelectorAll<HTMLElement>('[data-reveal]:not([data-reveal="lines"])')].filter(
    belowFold,
  );
  gsap.set(blocks, { opacity: 0, y: distance() });
  ScrollTrigger.batch(blocks, {
    start: START,
    once: true,
    onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.8, ease: EASE, stagger: 0.1 }),
  });
}

/** Grup elemen kecil (chip, tombol, statistik): anak-anaknya muncul cepat berurutan. */
function initStaggerGroups(): void {
  whenNear(document.querySelectorAll('[data-stagger]'), (group, entry) => {
    // Posisi dari IntersectionObserver, tanpa memaksa layout. Grup di layar pertama tidak disembunyikan.
    if (entry.boundingClientRect.top <= window.innerHeight * 0.9) return;
    const items = [...group.children] as HTMLElement[];
    gsap.from(items, {
      opacity: 0,
      y: 16,
      scale: 0.96,
      duration: 0.6,
      stagger: 0.05,
      ease: EASE,
      scrollTrigger: { trigger: group, start: START, once: true },
    });
  });
}

/** Kartu: spring Motion. Kartu sejajar (satu grid/rel) diberi jeda berurutan. Hover diatur CSS (.lift). */
function initCards(): void {
  const cards = [...document.querySelectorAll<HTMLElement>('[data-card]')].filter(belowFold);
  const y = distance();
  cards.forEach((card) => {
    card.style.opacity = '0';
    card.style.transform = `translateY(${y}px)`;
  });
  inView(
    cards,
    (card) => {
      const siblings = [...(card.parentElement?.children ?? [])];
      const visibleIndex = siblings
        .filter((el) => el.getBoundingClientRect().top < window.innerHeight)
        .indexOf(card);
      animate(
        card,
        { opacity: 1, y: [y, 0] },
        { type: 'spring', stiffness: 120, damping: 20, delay: Math.max(visibleIndex, 0) * 0.08 },
      );
    },
    { amount: 0.15 },
  );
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
      scrollTrigger: { trigger: el, start: START, once: true },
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

export function initScrollAnimations(): void {
  initSmoothScroll();
  initHeadings();
  initParagraphs();
  initBlocks();
  initStaggerGroups();
  initCards();
  initCountUp();
  initScrubbedBackgrounds();
  keepTriggersInSync();
}

// Kontras WCAG dan penyesuaian warna logo brand. Dipakai saat build (frontmatter Astro).

const luminance = (hex: string): number => {
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(hex.replace('#', '').slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const contrast = (a: string, b: string): number => {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

const mix = (hex: string, target: number, amount: number): string =>
  '#' +
  [0, 2, 4]
    .map((i) => {
      const v = parseInt(hex.replace('#', '').slice(i, i + 2), 16);
      return Math.round(v + (target - v) * amount)
        .toString(16)
        .padStart(2, '0');
    })
    .join('');

/**
 * Warna brand apa adanya bila sudah cukup kontras di atas `bg`; bila belum, digeser bertahap
 * ke hitam (latar terang) atau putih (latar gelap) sampai mencapai `min` (3:1 = batas WCAG untuk ikon).
 */
export function readableOn(hex: string, bg: string, min = 3): string {
  const brand = hex.startsWith('#') ? hex : `#${hex}`;
  const target = luminance(bg) > 0.4 ? 0 : 255;
  for (let amount = 0; amount <= 1; amount += 0.05) {
    const candidate = mix(brand, target, amount);
    if (contrast(candidate, bg) >= min) return candidate;
  }
  return target === 0 ? '#000000' : '#ffffff';
}

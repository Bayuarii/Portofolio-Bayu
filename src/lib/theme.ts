// Satu sumber kebenaran untuk tema. Dipakai ThemeSwitch.vue; key juga dikirim ke script inline di Base.astro.
export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'theme';
const DARK_QUERY = '(prefers-color-scheme: dark)';

function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark';
}

/** Pilihan manual pengguna, atau null jika belum pernah memilih. */
export function getStoredTheme(): Theme | null {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(value) ? value : null;
  } catch {
    return null; // localStorage bisa diblokir (mode privat / kebijakan browser)
  }
}

export function getSystemTheme(): Theme {
  return window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light';
}

export function getActiveTheme(): Theme {
  const value = document.documentElement.dataset.theme;
  return isTheme(value) ? value : getSystemTheme();
}

export function applyTheme(theme: Theme, persist: boolean): void {
  document.documentElement.dataset.theme = theme;
  if (!persist) return;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // tetap jalan tanpa persistensi
  }
}

/** Ikuti perubahan tema OS selama pengguna belum memilih manual. Mengembalikan fungsi unsubscribe. */
export function watchSystemTheme(onChange: (theme: Theme) => void): () => void {
  const media = window.matchMedia(DARK_QUERY);
  const handler = (event: MediaQueryListEvent) => {
    if (getStoredTheme() === null) onChange(event.matches ? 'dark' : 'light');
  };
  media.addEventListener('change', handler);
  return () => media.removeEventListener('change', handler);
}

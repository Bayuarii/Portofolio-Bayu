// Repo publik milik sendiri (tanpa fork), diambil dari GitHub REST API saat build.
// Build ulang harian: .github/workflows/daily-rebuild.yml. Gagal fetch -> pakai angka cadangan, build tetap jalan.

interface GithubRepo {
  name: string;
  fork: boolean;
}

const PER_PAGE = 100;
const MAX_PAGES = 10; // pengaman loop; 1000 repo jauh di atas kebutuhan

async function fetchOwnRepoNames(user: string): Promise<string[]> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'portfolio-build',
  };
  // Opsional: tanpa token batasnya 60 request/jam per IP (mesin build Vercel dipakai bersama).
  const token = import.meta.env?.GITHUB_TOKEN; // tanpa prefix PUBLIC_: hanya di server/build. `?.`: aman di luar Astro (tsx)
  if (token) headers.Authorization = `Bearer ${token}`;

  const names: string[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const url = `https://api.github.com/users/${user}/repos?type=owner&per_page=${PER_PAGE}&page=${page}`;
    const res = await fetch(url, { headers, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`GitHub API ${res.status} ${res.statusText}`);
    const repos = (await res.json()) as GithubRepo[];
    names.push(...repos.filter((repo) => !repo.fork).map((repo) => repo.name));
    if (repos.length < PER_PAGE) break;
  }
  return names;
}

const cache = new Map<string, Promise<string[] | null>>();

/** Nama repo, atau null bila GitHub gagal. Dipanggil beberapa komponen per build; request hanya sekali. */
function getOwnRepoNames(user: string): Promise<string[] | null> {
  if (!cache.has(user)) {
    cache.set(
      user,
      fetchOwnRepoNames(user).catch((error: unknown) => {
        console.warn('[github] daftar repo gagal diambil, pakai angka cadangan:', error);
        return null;
      }),
    );
  }
  return cache.get(user)!;
}

/** Nama repo dari URL GitHub, mis. https://github.com/Bayuarii/HYDRO-Siak -> "hydro-siak" (huruf kecil). */
export const repoNameFromUrl = (url: string): string | undefined =>
  new URL(url).pathname.split('/').filter(Boolean)[1]?.toLowerCase();

export interface RepoStats {
  /** Semua repo publik milik sendiri (tanpa fork). */
  total: number;
  /** Repo yang belum tampil sebagai kartu project (angka "+N more on GitHub"). */
  notShown: number;
}

/**
 * @param shownRepoUrls URL repo yang sudah diwakili kartu project.
 * @param fallbackTotal dipakai bila GitHub gagal.
 */
export async function getRepoStats(user: string, shownRepoUrls: string[], fallbackTotal: number): Promise<RepoStats> {
  const shown = new Set(shownRepoUrls.map(repoNameFromUrl).filter(Boolean));
  const names = await getOwnRepoNames(user);
  if (!names) return { total: fallbackTotal, notShown: Math.max(fallbackTotal - shown.size, 0) };
  const existing = new Set(names.map((name) => name.toLowerCase()));
  for (const name of shown) {
    if (name && !existing.has(name)) console.warn(`[github] repo "${name}" di kartu project tidak ditemukan (salah ketik / private?)`);
  }
  return {
    total: names.length,
    notShown: names.filter((name) => !shown.has(name.toLowerCase())).length,
  };
}

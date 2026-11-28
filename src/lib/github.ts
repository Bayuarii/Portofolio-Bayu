// Jumlah repo publik milik sendiri (tanpa fork), diambil dari GitHub REST API saat build.
// Build ulang harian: .github/workflows/daily-rebuild.yml. Gagal fetch -> pakai angka cadangan, build tetap jalan.

interface GithubRepo {
  fork: boolean;
}

const PER_PAGE = 100;
const MAX_PAGES = 10; // pengaman loop; 1000 repo jauh di atas kebutuhan

async function fetchOwnRepoCount(user: string): Promise<number> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'portfolio-build',
  };
  // Opsional: tanpa token batasnya 60 request/jam per IP (mesin build Vercel dipakai bersama).
  const token = import.meta.env?.GITHUB_TOKEN; // tanpa prefix PUBLIC_: hanya di server/build. `?.`: aman di luar Astro (tsx)
  if (token) headers.Authorization = `Bearer ${token}`;

  let count = 0;
  for (let page = 1; page <= MAX_PAGES; page++) {
    const url = `https://api.github.com/users/${user}/repos?type=owner&per_page=${PER_PAGE}&page=${page}`;
    const res = await fetch(url, { headers, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`GitHub API ${res.status} ${res.statusText}`);
    const repos = (await res.json()) as GithubRepo[];
    count += repos.filter((repo) => !repo.fork).length;
    if (repos.length < PER_PAGE) break;
  }
  return count;
}

const cache = new Map<string, Promise<number>>();

/** Dipanggil beberapa komponen dalam satu build; request ke GitHub hanya sekali. */
export function getOwnPublicRepoCount(user: string, fallback: number): Promise<number> {
  if (!cache.has(user)) {
    cache.set(
      user,
      fetchOwnRepoCount(user).catch((error: unknown) => {
        console.warn(`[github] jumlah repo gagal diambil, pakai cadangan ${fallback}:`, error);
        return fallback;
      }),
    );
  }
  return cache.get(user)!;
}

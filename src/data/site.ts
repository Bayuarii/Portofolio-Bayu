// Copy dan link statis situs. Projects & experience ada di src/content (Content Collections).
import {
  siAstro,
  siFigma,
  siGithub,
  siWhatsapp,
  siJavascript,
  siLaravel,
  siMysql,
  siPhp,
  siPostgresql,
  siPython,
  siTailwindcss,
  siTypescript,
  siVuedotjs,
} from 'simple-icons'; // path SVG + warna brand, hanya dipakai saat build
import { icons as logoSet } from '@iconify-json/logos'; // logo multi-warna (CC0), hanya saat build

/** Logo multi-warna: SVG utuh dari set `logos`. `flatFills` mengganti isi gradien dengan warna datar, berurutan. */
export interface MulticolorLogo {
  viewBox: string;
  body: string;
}
function multicolor(name: string, flatFills: string[] = []): MulticolorLogo {
  const icon = logoSet.icons[name];
  if (!icon) throw new Error(`Logo "${name}" tidak ada di @iconify-json/logos`);
  let i = 0;
  const body = icon.body
    .replace(/<defs>[\s\S]*?<\/defs>/, '')
    .replace(/fill="url\(#[^)]+\)"/g, () => `fill="${flatFills[i++] ?? 'currentColor'}"`);
  return { viewBox: `0 0 ${icon.width ?? logoSet.width} ${icon.height ?? logoSet.height}`, body };
}

// wa.me butuh format internasional tanpa '+': 0896... -> 62896...
// Di luar Astro (scripts/ingest.ts lewat tsx) import.meta.env tidak ada; nilainya dari process.env.
const whatsappNumber = (import.meta.env?.PUBLIC_WHATSAPP_NUMBER ?? globalThis.process?.env.PUBLIC_WHATSAPP_NUMBER ?? '').replace(/\D/g, '').replace(/^0/, '62');

export const person = {
  name: 'Putu Bayu Ari Pradnya',
  email: 'bayuaripradnya@gmail.com',
  university: 'UPN "Veteran" Jawa Timur',
  city: 'Surabaya',
  github: 'https://github.com/Bayuarii',
  linkedin: 'https://www.linkedin.com/in/PutuBayuAri',
  cv: '/cv/Putu-Bayu-CV.pdf', // TODO: file CV PDF belum ada di public/cv/
  // Dari PUBLIC_WHATSAPP_NUMBER (.env lokal + Environment Variables di Vercel). Kosong = tombol disembunyikan.
  whatsapp: whatsappNumber ? `https://wa.me/${whatsappNumber}` : null,
  githubUser: 'Bayuarii',
  // Cadangan bila GitHub API gagal saat build. Angka asli diambil otomatis (lib/github.ts).
  publicReposFallback: 16,
} as const;

// Logo tombol kontak. LinkedIn & WhatsApp warna asli; GitHub ikut warna teks (hitamnya hilang di dark mode).
export const socialLogos = {
  linkedin: multicolor('linkedin-icon'),
  github: siGithub.path,
  // ikon app: kotak hitam bersudut bulat, glyph WhatsApp putih (simple-icons) di tengah
  whatsapp: {
    viewBox: '0 0 24 24',
    body: `<rect width="24" height="24" rx="5.5" fill="#000"/><path fill="#fff" transform="translate(4.5 4.5) scale(0.625)" d="${siWhatsapp.path}"/>`,
  },
};

export const navLinks = [
  { href: '#about', label: 'About' },
  { href: '#work', label: 'Work' },
  { href: '#skills', label: 'Skills' },
  { href: '#experience', label: 'Experience' },
  { href: '#ask', label: 'Ask Bayka' },
] as const;

/** Paragraf About. Juga dibaca scripts/ingest.ts sebagai sumber jawaban Bayka. */
export const aboutIntro =
  'I like the moment a model leaves the notebook and turns into something people can click. Most days that means Laravel and Vue on one screen, and a CNN training on medical images on the other.';

export const heroWords = ['intelligent', 'useful', 'scalable', 'human'] as const;

/** Statistik About. Jumlah repo dihitung saat build dari GitHub (tanpa fork). */
export const stats = (publicRepos: number) => [
  { value: '3+', label: 'years writing code' },
  { value: String(publicRepos), label: 'public repositories' },
  { value: '50+', label: 'campus projects' },
];

export const whatIDo = [
  'Full-stack web development',
  'Machine learning',
  'Deep learning',
  'Medical image analysis',
  'LLM chatbots and agents',
  'Data analysis',
] as const;

// Tech stack untuk pita marquee dan kartu "Tools I reach for". Sengaja tanpa library Python.
// `hex` = warna brand asli, dipakai apa adanya. Logo dekoratif (nama selalu tertulis di sebelahnya).
// `art` = logo multi-warna, menggantikan `icon` + `hex`.
export interface StackItem {
  name: string;
  role: string;
  icon: string;
  hex: string;
  art?: MulticolorLogo;
}

export const stack: StackItem[] = [
  { name: 'Laravel', role: 'Backend', icon: siLaravel.path, hex: siLaravel.hex },
  { name: 'PHP', role: 'Language', icon: siPhp.path, hex: siPhp.hex },
  { name: 'JavaScript', role: 'Language', icon: siJavascript.path, hex: siJavascript.hex },
  { name: 'TypeScript', role: 'Language', icon: siTypescript.path, hex: siTypescript.hex },
  { name: 'Vue', role: 'Frontend', icon: siVuedotjs.path, hex: siVuedotjs.hex },
  { name: 'Astro', role: 'Web framework', icon: siAstro.path, hex: siAstro.hex },
  { name: 'Tailwind CSS', role: 'Styling', icon: siTailwindcss.path, hex: siTailwindcss.hex },
  { name: 'PostgreSQL', role: 'Database', icon: siPostgresql.path, hex: siPostgresql.hex },
  { name: 'MySQL', role: 'Database', icon: siMysql.path, hex: siMysql.hex },
  {
    name: 'Python',
    role: 'ML and data',
    icon: siPython.path,
    hex: siPython.hex,
    art: multicolor('python', ['#3776ab', '#ffd43b']), // warna resmi biru + kuning, tanpa gradien
  },
  { name: 'Figma', role: 'UI design', icon: siFigma.path, hex: siFigma.hex, art: multicolor('figma') },
];

export const softSkills = [
  'Leadership',
  'Research writing',
  'Teamwork',
  'Project management',
  'Problem solving',
] as const;

export const ovenItems = [
  {
    status: 'Training',
    tag: 'Thesis',
    title: 'Diabetic retinopathy grading',
    description: 'DenseNet121 with CORAL and class-balanced loss, grading severity on fundus images.',
    note: '$ python train.py --model densenet121',
    terminal: true,
  },
  {
    status: 'Writing',
    tag: 'Journal article',
    title: 'Brain tumor segmentation',
    description: 'Attention U-Net with adaptive contrast enhancement on MRI scans.',
    note: 'A browser demo unlocks when the model is done.',
    terminal: false,
  },
  {
    status: 'Building',
    tag: "You're on it",
    title: 'This website',
    description: "Yes, the page you're reading. Astro, Vue and an assistant that knows my work.",
    note: 'Found a bug? You get credit in the changelog.',
    terminal: false,
  },
] as const;

export const askChips = [
  'What has he built with Vue?',
  'Explain MELORA',
  'Which ML frameworks does he use?',
  'Send me his CV',
] as const;

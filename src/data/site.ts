// Copy dan link statis situs. Projects & experience ada di src/content (Content Collections).
import {
  siAstro,
  siFigma,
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

const whatsappNumber = (import.meta.env.PUBLIC_WHATSAPP_NUMBER ?? '').replace(/\D/g, '');

export const person = {
  name: 'Putu Bayu Ari Pradnya',
  email: 'bayuaripradnya@gmail.com',
  university: 'UPN "Veteran" Jawa Timur',
  city: 'Surabaya',
  github: 'https://github.com/Bayuarii',
  linkedin: 'https://www.linkedin.com/in/PutuBayuAri',
  cv: '/cv/Putu-Bayu-CV.pdf', // TODO: file CV PDF belum ada di public/cv/
  // TODO: isi PUBLIC_WHATSAPP_NUMBER di .env. Kosong = tombol WhatsApp disembunyikan.
  whatsapp: whatsappNumber ? `https://wa.me/${whatsappNumber}` : null,
  publicRepos: 14,
} as const;

export const navLinks = [
  { href: '#about', label: 'About' },
  { href: '#work', label: 'Work' },
  { href: '#skills', label: 'Skills' },
  { href: '#experience', label: 'Experience' },
  { href: '#ask', label: 'Ask Bayu' },
] as const;

export const heroWords = ['intelligent', 'useful', 'scalable', 'human'] as const;

export const stats = [
  { value: '3+', label: 'years writing code' },
  { value: String(person.publicRepos), label: 'public repositories' },
  { value: '2', label: 'medical vision models' },
] as const;

export const whatIDo = [
  'Full-stack web development',
  'Machine learning',
  'Medical image analysis',
  'LLM chatbots and agents',
  'Data analysis',
] as const;

// Tech stack untuk pita marquee dan kartu "Tools I reach for". Sengaja tanpa library Python.
// `hex` = warna brand asli, dipakai apa adanya. Logo dekoratif (nama selalu tertulis di sebelahnya).
export const stack = [
  { name: 'Laravel', role: 'Backend', icon: siLaravel.path, hex: siLaravel.hex },
  { name: 'PHP', role: 'Language', icon: siPhp.path, hex: siPhp.hex },
  { name: 'JavaScript', role: 'Language', icon: siJavascript.path, hex: siJavascript.hex },
  { name: 'TypeScript', role: 'Language', icon: siTypescript.path, hex: siTypescript.hex },
  { name: 'Vue', role: 'Frontend', icon: siVuedotjs.path, hex: siVuedotjs.hex },
  { name: 'Astro', role: 'Web framework', icon: siAstro.path, hex: siAstro.hex },
  { name: 'Tailwind CSS', role: 'Styling', icon: siTailwindcss.path, hex: siTailwindcss.hex },
  { name: 'PostgreSQL', role: 'Database', icon: siPostgresql.path, hex: siPostgresql.hex },
  { name: 'MySQL', role: 'Database', icon: siMysql.path, hex: siMysql.hex },
  { name: 'Python', role: 'ML and data', icon: siPython.path, hex: siPython.hex },
  { name: 'Figma', role: 'UI design', icon: siFigma.path, hex: siFigma.hex },
] as const;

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

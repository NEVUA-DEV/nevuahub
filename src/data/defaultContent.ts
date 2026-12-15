import type { SiteContent } from '../types'

export const DEFAULT_SITE_CONTENT: SiteContent = {
  hero: {
    eyebrow: "Angkatan 13 · Ma'had Babussalam",
    title: 'NevuaHub Angkatan 13',
    description:
      'Direktori teman seangkatan, galeri kegiatan, arsip belajar, dan pengumuman resmi Angkatan Nevua.',
  },
  infoBoard: {
    eyebrow: 'Papan informasi',
    title: 'Pengumuman angkatan',
    note: 'Diperbarui terus Oleh Admin Angkatan 13. Pastikan untuk memeriksa papan ini secara berkala.',
  },
  memoryVault: {
    eyebrow: 'Dokumentasi',
    title: 'Memory Vault',
    description: 'Arsip dokumentasi kegiatan Angkatan 13 dan tautan album penuh di Google Drive.',
    adminNote: '',
    sharedDriveUrl: '',
    sharedDriveLabel: 'Buka Folder Google Drive Utama',
  },
  yearbook: {
    eyebrow: 'Angkatan 13',
    title: 'Direktori Anggota',
    description: 'Profil teman seangkatan lengkap dengan asal daerah, asrama, kelas, dan kontak media sosial.',
  },
  awards: {
    eyebrow: 'Suara angkatan',
    title: 'Awards dan Polling',
    description: 'Setiap akun anggota mendapat satu suara untuk masing-masing nominasi dan polling.',
  },
  wall: {
    eyebrow: 'Papan pesan',
    title: 'Wall of Memories',
    description: 'Kesan, doa, dan catatan dari teman seangkatan. Setiap kiriman tampil setelah disetujui admin.',
  },
  studyHub: {
    eyebrow: 'Belajar',
    title: 'Arsip Belajar',
    description: 'Rangkuman pelajaran, catatan kelas, dan kisi-kisi ujian yang dibagikan teman seangkatan.',
  },
  lapak: {
    eyebrow: 'Merch dan usaha',
    title: 'Lapak Nevua',
    description: 'Merchandise resmi angkatan serta usaha dan jasa dari teman seangkatan.',
  },
  soundtrack: {
    eyebrow: 'Audio',
    title: 'Soundtrack Angkatan',
    description:
      "Playlist kolaboratif Spotify dan YouTube berisi lagu yang sering diputar saat kegiatan di Ma'had.",
  },
  footer: {
    tagline: "Angkatan 13 Ma'had Babussalam",
    copyright: 'Angkatan 13',
  },
}

/** Merges partial remote content over DEFAULT_SITE_CONTENT so all fields stay defined. */
export function mergeSiteContent(partial?: Partial<SiteContent> | null): SiteContent {
  const src = partial || {}
  return {
    hero: { ...DEFAULT_SITE_CONTENT.hero, ...(src.hero || {}) },
    infoBoard: { ...DEFAULT_SITE_CONTENT.infoBoard, ...(src.infoBoard || {}) },
    memoryVault: { ...DEFAULT_SITE_CONTENT.memoryVault, ...(src.memoryVault || {}) },
    yearbook: { ...DEFAULT_SITE_CONTENT.yearbook, ...(src.yearbook || {}) },
    awards: { ...DEFAULT_SITE_CONTENT.awards, ...(src.awards || {}) },
    wall: { ...DEFAULT_SITE_CONTENT.wall, ...(src.wall || {}) },
    studyHub: { ...DEFAULT_SITE_CONTENT.studyHub, ...(src.studyHub || {}) },
    lapak: { ...DEFAULT_SITE_CONTENT.lapak, ...(src.lapak || {}) },
    soundtrack: { ...DEFAULT_SITE_CONTENT.soundtrack, ...(src.soundtrack || {}) },
    footer: { ...DEFAULT_SITE_CONTENT.footer, ...(src.footer || {}) },
  }
}

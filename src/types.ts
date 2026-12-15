export type Category = 'Rihlah' | 'Classmeeting' | 'Momen Asrama' | 'Kegiatan Ma\u2019had'

export interface Member {
  id: string
  nama: string
  panggilan: string
  asalDaerah: string
  asrama: string
  kelas: string
  ig?: string
  tiktok?: string
  quote: string
  funFact: string
  photoUrl?: string
  ownerUid?: string
  status: 'approved' | 'pending' | 'rejected'
}

export interface Album {
  id: string
  judul: string
  deskripsi?: string
  kategori: Category
  tanggal: string
  driveUrl: string
  highlights: string[]
  uploader?: string
  ownerUid?: string
  status?: 'approved' | 'pending' | 'rejected'
  createdAt?: number
}

export interface CountdownAgenda {
  id: string
  label: string
  title: string
  note?: string
  target: string
  isPrimary?: boolean
}

export interface PageHeaderContent {
  eyebrow: string
  title: string
  description: string
}

export interface SiteContent {
  hero: PageHeaderContent
  infoBoard: {
    eyebrow: string
    title: string
    note: string
  }
  memoryVault: PageHeaderContent & {
    adminNote: string
    sharedDriveUrl: string
    sharedDriveLabel: string
  }
  yearbook: PageHeaderContent
  awards: PageHeaderContent
  wall: PageHeaderContent
  studyHub: PageHeaderContent
  lapak: PageHeaderContent
  soundtrack: PageHeaderContent
  footer: {
    tagline: string
    copyright: string
  }
}

export type PollType = 'award' | 'poll'
export type PollStatus = 'open' | 'closed'

export interface Poll {
  id: string
  type: PollType
  title: string
  desc: string
  options: string[]
  votes: Record<string, number>
  voters?: string[]
  status: PollStatus
  createdAt: number
  creatorUid?: string
  creatorName?: string
}

export interface WallPost {
  id: string
  message: string
  authorName: string
  authorUid?: string
  anonymous: boolean
  approved: boolean
  createdAt: number
}

export type MemoryPost = WallPost

export interface StudyNote {
  id: string
  judul: string
  mapel: string
  jenjang: string
  uploader: string
  driveUrl: string
  createdAt: number
  status: 'approved' | 'pending' | 'rejected'
}

export interface LapakItem {
  id: string
  kategori: 'merch' | 'usaha'
  nama: string
  deskripsi: string
  harga: number
  penjual: string
  stok: string
  wa: string
  photoUrl: string
  ownerUid?: string
  status: 'approved' | 'pending' | 'rejected'
}

export interface Announcement {
  id: string
  judul: string
  isi: string
  kategori: 'Penting' | 'Nyawit' | 'Random' | 'Jaket' | 'Kumpul' | 'Liburan' | 'Umum' | string
  pinned: boolean
}

export interface Soundtrack {
  spotifyEmbed: string
  youtubeEmbed: string
  memories: { id: string; judul: string; cerita: string }[]
}

export interface SoundtrackPlaylist {
  id: string
  title: string
  platform: 'spotify' | 'youtube'
  embedUrl: string
  submittedBy: string
  ownerUid: string
  createdAt: number
  status: 'approved' | 'pending' | 'rejected'
}

export interface UserProfile {
  uid: string
  email: string
  name: string
  isVerified: boolean
  isAdmin: boolean
}

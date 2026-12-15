import type {
  Album,
  Announcement,
  LapakItem,
  Member,
  Poll,
  Soundtrack,
  StudyNote,
  WallPost,
} from '../types'

export interface DemoUser {
  uid: string
  email: string
  name: string
  isVerified: boolean
  isAdmin: boolean
}

export const demoUsers: DemoUser[] = [
  { uid: 'demo-admin-1', email: 'admin@nevua.id', name: 'Admin Nevua', isVerified: true, isAdmin: true },
  { uid: 'demo-1', email: 'anggota@nevua.id', name: 'Anggota Nevua', isVerified: true, isAdmin: false },
]

export const demoMembers: Member[] = []

export const demoAlbums: Album[] = []

export const demoPolls: Poll[] = []

export const demoWall: WallPost[] = []

export const demoNotes: StudyNote[] = []

export const demoLapak: LapakItem[] = []

export const demoAnnouncements: Announcement[] = []

export const demoSoundtrack: Soundtrack = {
  spotifyEmbed: '',
  youtubeEmbed: '',
  memories: [],
}

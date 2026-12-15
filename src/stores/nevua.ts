import { defineStore } from 'pinia'
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth'
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  setDoc,
  getDoc,
  query,
  where,
  increment,
  arrayUnion,
  runTransaction,
  FieldPath,
} from 'firebase/firestore'
import { auth, db, googleProvider, useDemoMode } from '../firebase'
import {
  demoUsers,
  demoMembers,
  demoAlbums,
  demoPolls,
  demoWall,
  demoNotes,
  demoLapak,
  demoAnnouncements,
  demoSoundtrack,
} from '../data/demoData'
import { DEFAULT_SITE_CONTENT, mergeSiteContent } from '../data/defaultContent'
import type {
  UserProfile,
  Member,
  Album,
  Poll,
  WallPost,
  StudyNote,
  LapakItem,
  Announcement,
  Soundtrack,
  SoundtrackPlaylist,
  CountdownAgenda,
  SiteContent,
} from '../types'

export const ACCESS_CODE = 'NEVUA13'

const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x))

export const useNevuaStore = defineStore('nevua', {
  state: () => ({
    demoMode: useDemoMode(),
    user: null as UserProfile | null,
    authReady: false,
    authModalOpen: false,

    members: [] as Member[],
    albums: [] as Album[],
    polls: [] as Poll[],
    wall: [] as WallPost[],
    notes: [] as StudyNote[],
    lapak: [] as LapakItem[],
    announcements: [] as Announcement[],
    soundtrackPlaylists: [] as SoundtrackPlaylist[],
    soundtrack: {
      spotifyEmbed: '',
      youtubeEmbed: '',
      memories: [],
    } as Soundtrack,
    countdownTarget: null as string | null,
    countdownAgendas: [] as CountdownAgenda[],
    siteContent: clone(DEFAULT_SITE_CONTENT) as SiteContent,
    myPendingAlbums: [] as Album[],

    wallPrivate: {} as Record<string, { authorUid: string; realName: string }>,
    myVotes: {} as Record<string, string>,
    _unsubs: [] as (() => void)[],
  }),

  getters: {
    isMember: (s) => Boolean(s.user?.isVerified),
    isAdmin: (s) => Boolean(s.user?.isAdmin),

    approvedMembers: (s) => s.members.filter((m) => m.status === 'approved'),
    approvedAlbums: (s) => s.albums.filter((a) => !a.status || a.status === 'approved'),
    approvedWall: (s) => s.wall.filter((w) => w.approved),
    approvedNotes: (s) => s.notes.filter((n) => n.status === 'approved'),
    approvedLapak: (s) => s.lapak.filter((l) => l.status === 'approved'),
    pendingAlbums: (s) => s.albums.filter((a) => a.status === 'pending'),
    pendingWall: (s) => s.wall.filter((w) => !w.approved),
    pendingNotes: (s) => s.notes.filter((n) => n.status === 'pending'),
    approvedSoundtrackPlaylists: (s) =>
      s.soundtrackPlaylists
        .filter((playlist) => playlist.status === 'approved')
        .sort((a, b) => b.createdAt - a.createdAt),
    pendingSoundtrackPlaylists: (s) =>
      s.soundtrackPlaylists.filter((playlist) => playlist.status === 'pending'),
    openPolls: (s) => s.polls.filter((p) => p.status === 'open'),
    awards: (s) => s.polls.filter((p) => p.type === 'award').sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)),
    quickPolls: (s) => s.polls.filter((p) => p.type === 'poll').sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)),
    sortedCountdownAgendas: (s): CountdownAgenda[] => {
      if (s.countdownAgendas.length) {
        return [...s.countdownAgendas].sort((a, b) => Number(Boolean(b.isPrimary)) - Number(Boolean(a.isPrimary)))
      }
      if (s.countdownTarget) {
        return [
          {
            id: 'default-countdown',
            label: 'Hitung mundur',
            title: 'Haflah dan Wisuda',
            note: '',
            target: s.countdownTarget,
            isPrimary: true,
          },
        ]
      }
      return []
    },

    uniqueAsal: (s) => [...new Set(s.members.filter((m) => m.status === 'approved').map((m) => m.asalDaerah))].sort(),
    uniqueAsrama: (s) => [...new Set(s.members.filter((m) => m.status === 'approved').map((m) => m.asrama))].sort(),
    uniqueKelas: (s) => [...new Set(s.members.filter((m) => m.status === 'approved').map((m) => m.kelas))].sort(),
    uniqueMapel: (s) => [...new Set(s.notes.filter((n) => n.status === 'approved').map((n) => n.mapel))].sort(),
    uniqueJenjang: (s) => [...new Set(s.notes.filter((n) => n.status === 'approved').map((n) => n.jenjang))].sort(),
  },

  actions: {
    // ---------- AUTH ----------
    async init() {
      if (this.demoMode) {
        // mode demo: mulai sebagai tamu, kecuali ada sesi demo tersimpan
        const saved = localStorage.getItem('nevua_demo_user')
        this.user = saved ? JSON.parse(saved) : null
        this.loadMyVotes()
        this.authReady = true
        this.loadDemoData()
        return
      }
      await new Promise<void>((resolve) => {
        let first = true
        onAuthStateChanged(auth!, async (fbUser) => {
          try {
            this.user = fbUser
              ? await this.loadProfile(fbUser.uid, {
                  uid: fbUser.uid,
                  email: fbUser.email || '',
                  name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Anggota Nevua',
                })
              : null
          } catch (err) {
            console.error('Gagal memuat profil', err)
            this.user = null
          }
          this.authReady = true
          this.loadMyVotes()
          this.subscribeAll()
          if (first) {
            first = false
            resolve()
          }
        })
      })
    },

    loadMyVotes() {
      this.myVotes = this.user
        ? JSON.parse(localStorage.getItem(`nevua_votes_${this.user.uid}`) || '{}')
        : {}
    },

    async loadProfile(uid: string, base: { uid: string; email: string; name: string }): Promise<UserProfile> {
      if (this.demoMode) {
        const found = demoUsers.find((u) => u.uid === uid)
        return found ? clone(found) : { ...base, isVerified: false, isAdmin: false }
      }
      const ref = doc(db!, 'profiles', uid)
      const snap = await getDoc(ref)
      if (snap.exists()) {
        const d = snap.data()
        return { uid, email: d.email || base.email, name: d.name || base.name, isVerified: Boolean(d.isVerified), isAdmin: Boolean(d.isAdmin) }
      }
      const fresh: UserProfile = { ...base, isVerified: false, isAdmin: false }
      await setDoc(ref, fresh)
      return fresh
    },

    async verifyAccessCode(code: string): Promise<boolean> {
      if (code.trim().toUpperCase() !== ACCESS_CODE) return false
      if (!this.user) return false
      this.user.isVerified = true
      if (this.demoMode) {
        localStorage.setItem('nevua_demo_user', JSON.stringify(this.user))
      } else {
        await setDoc(doc(db!, 'profiles', this.user.uid), { isVerified: true }, { merge: true })
        this.subscribeAll()
      }
      return true
    },

    async loginEmail(email: string, password: string) {
      if (this.demoMode) {
        const found = demoUsers.find((u) => u.email === email)
        this.user = found
          ? clone(found)
          : {
              uid: 'demo-1',
              email,
              name: email.split('@')[0] || 'Anggota Nevua',
              isVerified: true,
              isAdmin: false,
            }
        localStorage.setItem('nevua_demo_user', JSON.stringify(this.user))
        this.loadMyVotes()
        return
      }
      await signInWithEmailAndPassword(auth!, email, password)
    },

    async registerEmail(name: string, email: string, password: string) {
      if (this.demoMode) {
        this.user = { uid: `demo-${Date.now()}`, email, name, isVerified: false, isAdmin: false }
        localStorage.setItem('nevua_demo_user', JSON.stringify(this.user))
        this.loadMyVotes()
        return
      }
      const cred = await createUserWithEmailAndPassword(auth!, email, password)
      await updateProfile(cred.user, { displayName: name })
      await setDoc(doc(db!, 'profiles', cred.user.uid), {
        uid: cred.user.uid, email, name, isVerified: false, isAdmin: false,
      })
    },

    async loginGoogle() {
      if (this.demoMode) {
        this.user = clone(demoUsers[1])
        localStorage.setItem('nevua_demo_user', JSON.stringify(this.user))
        this.loadMyVotes()
        return
      }
      await signInWithPopup(auth!, googleProvider)
    },

    async loginAdmin(email: string, password: string): Promise<boolean> {
      if (this.demoMode) {
        if (email && password) {
          this.user = clone(demoUsers[0])
          localStorage.setItem('nevua_demo_user', JSON.stringify(this.user))
          this.loadMyVotes()
          return true
        }
        return false
      }
      await signInWithEmailAndPassword(auth!, email, password)
      const prof = await this.loadProfile(auth!.currentUser!.uid, {
        uid: auth!.currentUser!.uid, email, name: auth!.currentUser!.displayName || 'Admin',
      })
      this.user = prof
      if (prof.isAdmin) this.subscribeAll()
      return prof.isAdmin
    },

    async logout() {
      if (this.demoMode) {
        this.user = null
        localStorage.removeItem('nevua_demo_user')
        this.loadMyVotes()
        return
      }
      await signOut(auth!)
      this.user = null
    },

    // ---------- DATA SUBSCRIPTIONS ----------
    subscribeAll() {
      if (this.demoMode) return
      this._unsubs.forEach((u) => u())
      this._unsubs = []
      this.myPendingAlbums = []
      const admin = this.isAdmin
      if (!admin) this.wallPrivate = {}
      const watch = (name: string, target: string, onlyApproved?: { field: string; value: unknown }) => {
        const ref = collection(db!, name)
        const q = onlyApproved && !admin ? query(ref, where(onlyApproved.field, '==', onlyApproved.value)) : ref
        const unsub = onSnapshot(
          q,
          (snap) => {
            ;(this as any)[target] = snap.docs.map((d) => ({ ...d.data(), id: d.id }))
          },
          (err) => console.error(`Gagal memuat ${name}`, err),
        )
        this._unsubs.push(unsub)
      }
      watch('members', 'members', { field: 'status', value: 'approved' })
      watch('albums', 'albums', { field: 'status', value: 'approved' })
      watch('polls', 'polls')
      watch('wall', 'wall', { field: 'approved', value: true })
      watch('notes', 'notes', { field: 'status', value: 'approved' })
      watch('lapak', 'lapak', { field: 'status', value: 'approved' })
      watch('soundtrackPlaylists', 'soundtrackPlaylists', { field: 'status', value: 'approved' })
      watch('announcements', 'announcements')
      if (this.isMember && !admin && this.user?.uid) {
        const myAlbumsQuery = query(collection(db!, 'albums'), where('ownerUid', '==', this.user.uid))
        this._unsubs.push(
          onSnapshot(
            myAlbumsQuery,
            (snap) => {
              this.myPendingAlbums = snap.docs
                .map((d) => ({ ...d.data(), id: d.id }) as Album)
                .filter((a) => a.status === 'pending')
            },
            (err) => console.error('Gagal memuat album tertunda', err),
          ),
        )
      }
      this._unsubs.push(
        onSnapshot(doc(db!, 'settings', 'soundtrack'), (s) => {
          if (s.exists()) this.soundtrack = s.data() as Soundtrack
        }),
        onSnapshot(doc(db!, 'settings', 'countdown'), (s) => {
          if (!s.exists()) {
            this.countdownAgendas = []
            this.countdownTarget = null
            return
          }
          const d = s.data() as { target?: string | null; agendas?: CountdownAgenda[] }
          if (Array.isArray(d.agendas)) {
            this.countdownAgendas = d.agendas
            const primary = d.agendas.find((a) => a.isPrimary) || d.agendas[0]
            this.countdownTarget = primary?.target || d.target || null
          } else {
            this.countdownTarget = d.target || null
            this.countdownAgendas = d.target
              ? [
                  {
                    id: 'default-countdown',
                    label: 'Hitung mundur',
                    title: 'Haflah dan Wisuda',
                    note: '',
                    target: d.target,
                    isPrimary: true,
                  },
                ]
              : []
          }
        }),
        onSnapshot(doc(db!, 'settings', 'content'), (s) => {
          this.siteContent = s.exists()
            ? mergeSiteContent(s.data() as Partial<SiteContent>)
            : clone(DEFAULT_SITE_CONTENT)
        }),
      )
      if (admin) {
        // identitas asli penulis anonim hanya bisa dibaca admin
        this._unsubs.push(
          onSnapshot(collection(db!, 'wallPrivate'), (snap) => {
            const map: Record<string, { authorUid: string; realName: string }> = {}
            snap.docs.forEach((d) => (map[d.id] = d.data() as any))
            this.wallPrivate = map
          }),
        )
      }
    },
    loadDemoData() {
      this.members = clone(demoMembers)
      this.albums = clone(demoAlbums)
      this.polls = clone(demoPolls)
      this.wall = clone(demoWall)
      this.wallPrivate = {}
      this.notes = clone(demoNotes)
      this.lapak = clone(demoLapak)
      this.announcements = clone(demoAnnouncements)
      this.soundtrackPlaylists = []
      this.soundtrack = clone(demoSoundtrack)
      this.countdownTarget = null
      this.countdownAgendas = []
      this.siteContent = clone(DEFAULT_SITE_CONTENT)
      this.myPendingAlbums = []
    },

    // ---------- VOTING ----------
    hasVoted(pollId: string) {
      if (this.myVotes[pollId]) return true
      const poll = this.polls.find((p) => p.id === pollId)
      return Boolean(this.user && poll?.voters?.includes(this.user.uid))
    },

    async vote(pollId: string, option: string): Promise<boolean> {
      if (!this.isMember || !this.user || this.hasVoted(pollId)) return false
      const poll = this.polls.find((p) => p.id === pollId)
      if (!poll || poll.status !== 'open') return false
      const uid = this.user.uid
      if (this.demoMode) {
        poll.votes[option] = (poll.votes[option] || 0) + 1
        poll.voters = [...(poll.voters || []), uid]
      } else {
        try {
          // transaksi menjamin 1 akun = 1 suara, dicek ulang di server per UID
          await runTransaction(db!, async (tx) => {
            const ref = doc(db!, 'polls', pollId)
            const snap = await tx.get(ref)
            const d = snap.data()
            if (!d || d.status !== 'open') throw new Error('closed')
            if ((d.voters || []).includes(uid)) throw new Error('voted')
            tx.update(ref, new FieldPath('votes', option), increment(1), 'voters', arrayUnion(uid))
          })
        } catch (err) {
          console.error('Gagal mengirim suara', err)
          return false
        }
      }
      this.myVotes[pollId] = option
      localStorage.setItem(`nevua_votes_${uid}`, JSON.stringify(this.myVotes))
      return true
    },
    // ---------- MEMBER SUBMISSIONS ----------
    async submitWallPost(message: string, anonymous: boolean) {
      if (!this.isMember || !this.user || !message.trim()) return
      const post: WallPost = {
        id: `w-${Date.now()}`,
        message: message.trim(),
        authorName: anonymous ? 'Anonim' : this.user.name,
        authorUid: this.user.uid,
        anonymous,
        approved: true,
        createdAt: Date.now(),
      }
      if (this.demoMode) {
        this.wall.unshift(post)
        this.wallPrivate[post.id] = { authorUid: this.user.uid, realName: this.user.name }
        return
      }
      // dokumen publik tidak memuat UID; identitas asli disimpan di koleksi admin-only
      const { id: _id, authorUid, ...publicData } = post
      const ref = await addDoc(collection(db!, 'wall'), publicData)
      await setDoc(doc(db!, 'wallPrivate', ref.id), { authorUid, realName: this.user.name })
    },
    async upsertMemberProfile(data: Partial<Member>) {
      if (!this.isMember) return
      if (data.id) {
        const { id, ...patch } = data
        if (this.demoMode) {
          const idx = this.members.findIndex((m) => m.id === id)
          if (idx >= 0) this.members[idx] = { ...this.members[idx], ...patch } as Member
        } else {
          await updateDoc(doc(db!, 'members', id), patch)
        }
      } else {
        const item: Member = {
          id: `m-${Date.now()}`,
          nama: data.nama || this.user!.name,
          panggilan: data.panggilan || '',
          asalDaerah: data.asalDaerah || '',
          asrama: data.asrama || '',
          kelas: data.kelas || '',
          ig: data.ig || '',
          tiktok: data.tiktok || '',
          quote: data.quote || '',
          funFact: data.funFact || '',
          photoUrl: data.photoUrl || '',
          ownerUid: this.user!.uid,
          status: 'approved',
        }
        if (this.demoMode) {
          this.members.unshift(item)
        } else {
          const { id, ...rest } = item
          await addDoc(collection(db!, 'members'), rest)
        }
      }
    },

    async submitStudyNote(data: { judul: string; mapel: string; jenjang: string; driveUrl: string }) {
      if (!this.isMember || !data.judul || !data.driveUrl) return
      const note: StudyNote = {
        id: `n-${Date.now()}`,
        ...data,
        uploader: this.user!.name,
        createdAt: Date.now(),
        status: 'approved',
      }
      if (this.demoMode) {
        this.notes.unshift(note)
      } else {
        const { id, ...rest } = note
        await addDoc(collection(db!, 'notes'), rest)
      }
    },

    async submitAlbum(data: {
      judul: string
      deskripsi?: string
      kategori: Album['kategori']
      tanggal: string
      driveUrl: string
      highlights: string[]
    }) {
      if (!this.isMember || !this.user || !data.judul.trim() || !data.driveUrl.trim()) return
      const album: Album = {
        id: `alb-${Date.now()}`,
        judul: data.judul.trim(),
        deskripsi: data.deskripsi?.trim() || '',
        kategori: data.kategori,
        tanggal:
          data.tanggal.trim() ||
          new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
        driveUrl: data.driveUrl.trim(),
        highlights: data.highlights,
        uploader: this.user.name,
        ownerUid: this.user.uid,
        createdAt: Date.now(),
        status: 'approved',
      }
      if (this.demoMode) {
        this.albums.unshift(album)
      } else {
        const { id, ...rest } = album
        await addDoc(collection(db!, 'albums'), rest)
      }
    },

    async submitPoll(data: { type: Poll['type']; title: string; desc?: string; options: string[] }) {
      if (!this.isMember || !this.user) return
      const cleanOpts = [...new Set(data.options.map((o) => o.trim()).filter(Boolean))]
      if (!data.title.trim() || cleanOpts.length < 2) return
      const poll: Poll = {
        id: `p-${Date.now()}`,
        type: data.type,
        title: data.title.trim(),
        desc: data.desc?.trim() || '',
        options: cleanOpts,
        votes: {},
        status: 'open',
        createdAt: Date.now(),
        creatorUid: this.user.uid,
        creatorName: this.user.name,
      }
      if (this.demoMode) {
        this.polls.unshift(poll)
      } else {
        const { id, ...rest } = poll
        await addDoc(collection(db!, 'polls'), rest)
      }
    },

    async deletePoll(id: string) {
      const target = this.polls.find((p) => p.id === id)
      if (!target) return
      if (!this.isAdmin && (!this.isMember || target.creatorUid !== this.user?.uid)) return
      await this.adminDelete('polls', id)
    },

    async submitLapakItem(data: Partial<LapakItem>) {
      if (!this.isMember || !data.nama || !data.harga) return
      const item: LapakItem = {
        id: `l-${Date.now()}`,
        kategori: data.kategori || 'usaha',
        nama: data.nama,
        deskripsi: data.deskripsi || '',
        harga: Number(data.harga),
        penjual: this.user!.name,
        stok: data.stok || 'Tersedia',
        wa: data.wa || '',
        photoUrl: data.photoUrl || '',
        ownerUid: this.user!.uid,
        status: 'approved',
      }
      if (this.demoMode) {
        this.lapak.unshift(item)
      } else {
        const { id, ...rest } = item
        await addDoc(collection(db!, 'lapak'), rest)
      }
    },

    async submitSoundtrackPlaylist(data: {
      title: string
      platform: SoundtrackPlaylist['platform']
      url: string
    }): Promise<'approved'> {
      if (!this.isMember || !this.user) {
        throw new Error('Masuk sebagai anggota terverifikasi untuk mengirim playlist.')
      }

      const title = data.title.trim()
      if (!title || title.length > 100) {
        throw new Error('Judul playlist wajib diisi dan maksimal 100 karakter.')
      }

      let url: URL
      try {
        url = new URL(data.url.trim())
      } catch {
        throw new Error('Masukkan tautan playlist yang valid.')
      }
      if (url.protocol !== 'https:') {
        throw new Error('Tautan playlist harus menggunakan HTTPS.')
      }

      let embedUrl: string
      if (data.platform === 'spotify') {
        const playlistId = url.hostname === 'open.spotify.com'
          ? url.pathname.match(/^\/(?:embed\/)?playlist\/([A-Za-z0-9]+)\/?$/)?.[1]
          : undefined
        if (!playlistId) {
          throw new Error('Gunakan tautan playlist dari open.spotify.com.')
        }
        embedUrl = `https://open.spotify.com/embed/playlist/${playlistId}`
      } else {
        const youtubeHosts = ['youtube.com', 'www.youtube.com', 'music.youtube.com']
        const playlistId = youtubeHosts.includes(url.hostname.toLowerCase())
          ? url.searchParams.get('list')
          : null
        if (!playlistId || !/^[A-Za-z0-9_-]+$/.test(playlistId)) {
          throw new Error('Gunakan tautan playlist YouTube yang memiliki ID playlist.')
        }
        embedUrl = `https://www.youtube.com/embed/videoseries?list=${playlistId}`
      }

      const status = 'approved'
      const playlist: Omit<SoundtrackPlaylist, 'id'> = {
        title,
        platform: data.platform,
        embedUrl,
        submittedBy: this.user.name,
        ownerUid: this.user.uid,
        createdAt: Date.now(),
        status,
      }
      if (this.demoMode) {
        this.soundtrackPlaylists.unshift({ id: `sp-${Date.now()}`, ...playlist })
      } else {
        await addDoc(collection(db!, 'soundtrackPlaylists'), playlist)
      }
      return status
    },

    // ---------- ADMIN ----------
    async adminAdd<K extends 'members' | 'albums' | 'polls' | 'notes' | 'lapak' | 'announcements' | 'wall' | 'soundtrackPlaylists'>(
      coll: K, data: any,
    ) {
      const item = { id: `a-${Date.now()}`, status: 'approved', ...data }
      if (this.demoMode) {
        ;(this as any)[coll].unshift(item)
      } else {
        const { id, ...rest } = item
        await addDoc(collection(db!, coll), rest)
      }
    },

    async adminUpdate<K extends 'members' | 'albums' | 'polls' | 'notes' | 'lapak' | 'announcements' | 'wall' | 'soundtrackPlaylists'>(
      coll: K, id: string, data: any,
    ) {
      if (this.demoMode) {
        const arr = (this as any)[coll] as any[]
        const idx = arr.findIndex((x) => x.id === id)
        if (idx >= 0) arr[idx] = { ...arr[idx], ...data }
      } else {
        await updateDoc(doc(db!, coll, id), data)
      }
    },

    async adminDelete<K extends 'members' | 'albums' | 'polls' | 'notes' | 'lapak' | 'announcements' | 'wall' | 'soundtrackPlaylists'>(
      coll: K, id: string,
    ) {
      if (this.demoMode) {
        const arr = (this as any)[coll] as any[]
        const idx = arr.findIndex((x) => x.id === id)
        if (idx >= 0) arr.splice(idx, 1)
      } else {
        await deleteDoc(doc(db!, coll, id))
      }
    },

    async setCountdownTarget(iso: string) {
      const current = [...this.sortedCountdownAgendas]
      if (current.length) {
        const primaryIdx = Math.max(0, current.findIndex((a) => a.isPrimary))
        current[primaryIdx] = { ...current[primaryIdx], target: iso, isPrimary: true }
        await this.saveCountdownAgendas(current)
      } else {
        await this.saveCountdownAgendas([
          {
            id: `cd-${Date.now()}`,
            label: 'Hitung mundur',
            title: 'Haflah dan Wisuda',
            note: '',
            target: iso,
            isPrimary: true,
          },
        ])
      }
    },

    async saveCountdownAgendas(agendas: CountdownAgenda[]) {
      const cleaned = agendas.map((a) => ({
        id: a.id || `cd-${Date.now()}`,
        label: a.label.trim() || 'Hitung mundur',
        title: a.title.trim(),
        note: a.note?.trim() || '',
        target: a.target,
        isPrimary: Boolean(a.isPrimary),
      }))
      if (cleaned.length) {
        let primaryIdx = cleaned.findIndex((a) => a.isPrimary)
        if (primaryIdx < 0) primaryIdx = 0
        cleaned.forEach((a, idx) => {
          a.isPrimary = idx === primaryIdx
        })
      }
      const primary = cleaned.find((a) => a.isPrimary) || cleaned[0] || null
      this.countdownAgendas = clone(cleaned)
      this.countdownTarget = primary?.target || null
      if (!this.demoMode) {
        await setDoc(doc(db!, 'settings', 'countdown'), {
          target: this.countdownTarget,
          agendas: this.countdownAgendas,
        })
      }
    },

    async saveSiteContent(data: SiteContent) {
      const merged = mergeSiteContent(data)
      this.siteContent = clone(merged)
      if (!this.demoMode) {
        await setDoc(doc(db!, 'settings', 'content'), merged)
      }
    },

    async resetSiteContent() {
      await this.saveSiteContent(clone(DEFAULT_SITE_CONTENT))
    },

    async setSoundtrack(data: Soundtrack) {
      this.soundtrack = data
      if (!this.demoMode) await setDoc(doc(db!, 'settings', 'soundtrack'), data, { merge: true })
    },

    async approveAlbum(id: string) { await this.adminUpdate('albums', id, { status: 'approved' }) },
    async rejectAlbum(id: string) { await this.adminDelete('albums', id) },
    async approveWallPost(id: string) { await this.adminUpdate('wall', id, { approved: true }) },
    async rejectWallPost(id: string) { await this.adminDelete('wall', id) },
    async approveNote(id: string) { await this.adminUpdate('notes', id, { status: 'approved' }) },
    async rejectNote(id: string) { await this.adminDelete('notes', id) },
  },
})

// re-export for convenience
export { query, where }

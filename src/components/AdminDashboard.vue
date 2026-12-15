<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  Bell,
  Check,
  Image as ImageIcon,
  Megaphone,
  MessagesSquare,
  Music,
  Plus,
  RotateCcw,
  School,
  Store,
  Trash2,
  Trophy,
  Users,
  X,
} from 'lucide-vue-next'
import { useNevuaStore } from '../stores/nevua'
import AdminCountdownCard from './admin/AdminCountdownCard.vue'
import AdminVaultTab from './admin/AdminVaultTab.vue'
import type { WallPost } from '../types'

const store = useNevuaStore()
const activeTab = ref<'wall' | 'notes' | 'info' | 'polls' | 'sound' | 'yearbook' | 'galeri' | 'lapak'>('info')
const notice = ref('')
const errorMsg = ref('')

function showNotice(msg: string) {
  errorMsg.value = ''
  notice.value = msg
  window.setTimeout(() => (notice.value = ''), 2800)
}

function showError(msg: string, err?: unknown) {
  if (err) console.error(msg, err)
  notice.value = ''
  errorMsg.value = msg
  window.setTimeout(() => (errorMsg.value = ''), 4500)
}

const tabs = [
  { id: 'info', label: 'Info & Timer', icon: Megaphone },
  { id: 'galeri', label: 'Memory Vault', icon: ImageIcon },
  { id: 'yearbook', label: 'Yearbook', icon: Users },
  { id: 'polls', label: 'Awards & Polling', icon: Trophy },
  { id: 'wall', label: 'Wall', icon: MessagesSquare },
  { id: 'notes', label: 'Arsip', icon: School },
  { id: 'lapak', label: 'Lapak', icon: Store },
  { id: 'sound', label: 'Soundtrack', icon: Music },
] as const

// Form state per tab
const newAnnouncement = ref({ judul: '', isi: '', kategori: 'Umum' as string, pinned: false })
const newPoll = ref({ type: 'award' as 'award' | 'poll', title: '', desc: '', options: '' })
const soundForm = ref({
  spotifyEmbed: store.soundtrack.spotifyEmbed || '',
  youtubeEmbed: store.soundtrack.youtubeEmbed || '',
  memories: [...(store.soundtrack.memories || [])],
})
const newSongMemory = ref({ judul: '', cerita: '' })

const newMember = ref({
  nama: '',
  panggilan: '',
  asalDaerah: '',
  asrama: '',
  kelas: '',
  ig: '',
  tiktok: '',
  quote: '',
  funFact: '',
  photoUrl: '',
})

const newNote = ref({
  judul: '',
  mapel: '',
  jenjang: 'XI',
  uploader: store.user?.name || 'Admin NEVUA',
  driveUrl: '',
})

const newLapak = ref({
  kategori: 'merch' as 'merch' | 'usaha',
  nama: '',
  deskripsi: '',
  harga: 0,
  penjual: '',
  stok: 'Tersedia',
  wa: '',
  photoUrl: '',
})

watch(
  () => store.soundtrack,
  (val) => {
    soundForm.value = {
      spotifyEmbed: val.spotifyEmbed || '',
      youtubeEmbed: val.youtubeEmbed || '',
      memories: [...(val.memories || [])],
    }
  },
  { deep: true },
)

async function runAction(fn: () => Promise<void>, okText: string) {
  try {
    await fn()
    showNotice(okText)
  } catch (err) {
    showError('Gagal menyimpan ke Firestore. Periksa koneksi atau aturan akses.', err)
  }
}

async function addMember() {
  if (!newMember.value.nama.trim()) return
  await runAction(async () => {
    await store.adminAdd('members', {
      ...newMember.value,
      panggilan: newMember.value.panggilan.trim() || newMember.value.nama.trim().split(' ')[0],
      status: 'approved',
    })
    newMember.value = {
      nama: '',
      panggilan: '',
      asalDaerah: '',
      asrama: '',
      kelas: '',
      ig: '',
      tiktok: '',
      quote: '',
      funFact: '',
      photoUrl: '',
    }
  }, 'Anggota berhasil ditambahkan.')
}

async function addNote() {
  if (!newNote.value.judul.trim() || !newNote.value.driveUrl.trim()) return
  await runAction(async () => {
    await store.adminAdd('notes', {
      judul: newNote.value.judul.trim(),
      mapel: newNote.value.mapel.trim() || 'Umum',
      jenjang: newNote.value.jenjang,
      uploader: newNote.value.uploader.trim() || store.user?.name || 'Admin NEVUA',
      driveUrl: newNote.value.driveUrl.trim(),
      createdAt: Date.now(),
      status: 'approved',
    })
    newNote.value = { judul: '', mapel: '', jenjang: 'XI', uploader: store.user?.name || 'Admin NEVUA', driveUrl: '' }
  }, 'Materi belajar ditambahkan.')
}

async function addLapak() {
  if (!newLapak.value.nama.trim() || !newLapak.value.harga) return
  await runAction(async () => {
    await store.adminAdd('lapak', {
      ...newLapak.value,
      harga: Number(newLapak.value.harga),
      penjual: newLapak.value.penjual.trim() || store.user?.name || 'Panitia NEVUA',
      status: 'approved',
    })
    newLapak.value = {
      kategori: newLapak.value.kategori,
      nama: '',
      deskripsi: '',
      harga: 0,
      penjual: '',
      stok: 'Tersedia',
      wa: '',
      photoUrl: '',
    }
  }, 'Item lapak ditambahkan.')
}

async function addAnnouncement() {
  if (!newAnnouncement.value.judul.trim()) return
  await runAction(async () => {
    await store.adminAdd('announcements', { ...newAnnouncement.value })
    newAnnouncement.value = { judul: '', isi: '', kategori: 'Umum', pinned: false }
  }, 'Pengumuman diterbitkan.')
}

async function createPoll() {
  const opts = [...new Set(newPoll.value.options.split(/[\n,]+/).map((o) => o.trim()).filter(Boolean))]
  if (!newPoll.value.title.trim() || opts.length < 2) {
    showError('Isi judul dan minimal dua pilihan yang berbeda.')
    return
  }
  await runAction(async () => {
    await store.adminAdd('polls', {
      type: newPoll.value.type,
      title: newPoll.value.title.trim(),
      desc: newPoll.value.desc.trim(),
      options: opts,
      votes: {},
      status: 'open',
      createdAt: Date.now(),
      creatorUid: store.user?.uid || '',
      creatorName: store.user?.name || 'Admin NEVUA',
    })
    newPoll.value = { type: 'award', title: '', desc: '', options: '' }
  }, 'Voting baru dibuka.')
}

async function saveSound() {
  await runAction(async () => {
    await store.setSoundtrack({
      spotifyEmbed: soundForm.value.spotifyEmbed.trim(),
      youtubeEmbed: soundForm.value.youtubeEmbed.trim(),
      memories: [...soundForm.value.memories],
    })
  }, 'Soundtrack disimpan.')
}

async function addSongMemory() {
  if (!newSongMemory.value.judul.trim() || !newSongMemory.value.cerita.trim()) return
  const nextMemories = [
    ...soundForm.value.memories,
    { id: `s-${Date.now()}`, judul: newSongMemory.value.judul.trim(), cerita: newSongMemory.value.cerita.trim() },
  ]
  await runAction(async () => {
    await store.setSoundtrack({
      spotifyEmbed: soundForm.value.spotifyEmbed.trim(),
      youtubeEmbed: soundForm.value.youtubeEmbed.trim(),
      memories: nextMemories,
    })
    newSongMemory.value = { judul: '', cerita: '' }
  }, 'Catatan lagu ditambahkan.')
}

async function removeSongMemory(id: string) {
  const nextMemories = soundForm.value.memories.filter((m) => m.id !== id)
  await runAction(async () => {
    await store.setSoundtrack({
      spotifyEmbed: soundForm.value.spotifyEmbed.trim(),
      youtubeEmbed: soundForm.value.youtubeEmbed.trim(),
      memories: nextMemories,
    })
  }, 'Catatan lagu dihapus.')
}

function realAuthor(w: WallPost) {
  const priv = store.wallPrivate[w.id]
  return { uid: priv?.authorUid ?? w.authorUid ?? '', name: priv?.realName ?? w.authorName }
}

const fmtDate = (ts: number) =>
  new Date(ts).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })

const pendingCount = computed(
  () =>
    store.pendingAlbums.length +
    store.pendingWall.length +
    store.pendingNotes.length +
    store.pendingSoundtrackPlaylists.length +
    store.members.filter((m) => m.status === 'pending').length +
    store.lapak.filter((l) => l.status === 'pending').length,
)
</script>

<template>
  <div class="pt-26 pb-8 max-w-5xl mx-auto px-4">
    <header class="flex flex-wrap items-end justify-between gap-4 mb-6">
      <div>
        <p class="text-xs font-semibold uppercase tracking-[0.08em] text-cerulean-deep">Pengurus</p>
        <h1 class="text-3xl font-bold tracking-[-0.03em] text-deep-slate mt-1">Dashboard Admin</h1>
        <p class="text-sm text-slate-body mt-1">Tambah data baru, kelola konten, dan moderasi kiriman anggota.</p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <span
          v-if="notice"
          class="px-3.5 py-1.5 rounded-full bg-emerald-500/12 text-emerald-800 text-xs font-semibold"
        >
          {{ notice }}
        </span>
        <span
          v-if="errorMsg"
          class="px-3.5 py-1.5 rounded-full bg-rose-500/12 text-rose-700 text-xs font-semibold"
        >
          {{ errorMsg }}
        </span>
        <span
          v-if="pendingCount"
          class="px-3.5 py-1.5 rounded-full bg-amber-500/14 text-amber-900 text-xs font-semibold tabular-nums"
        >
          {{ pendingCount }} menunggu moderasi
        </span>
      </div>
    </header>

    <div class="overflow-x-auto pb-2 mb-6">
      <div class="apple-segment">
        <button
          v-for="t in tabs"
          :key="t.id"
          type="button"
          class="apple-segment-btn whitespace-nowrap"
          :aria-selected="activeTab === t.id"
          @click="activeTab = t.id"
        >
          <component :is="t.icon" :size="14" /> {{ t.label }}
        </button>
      </div>
    </div>

    <!-- YEARBOOK ADMIN -->
    <section v-if="activeTab === 'yearbook'" class="grid gap-5 lg:grid-cols-5">
      <div class="apple-glass p-6 lg:col-span-2 h-fit">
        <h2 class="font-bold text-base text-deep-slate mb-4 flex items-center gap-2">
          <Users :size="16" class="text-cerulean-deep" /> Tambah anggota
        </h2>
        <form class="space-y-2.5" @submit.prevent="addMember">
          <input v-model="newMember.nama" required placeholder="Nama lengkap" class="field" />
          <div class="grid grid-cols-2 gap-2">
            <input v-model="newMember.panggilan" placeholder="Panggilan" class="field" />
            <input v-model="newMember.asalDaerah" placeholder="Rumah" class="field" />
          </div>
          <div class="grid grid-cols-2 gap-2">
            <select v-model="newMember.asrama" class="field">
              <option>10</option>
              <option>11</option>
              <option>Udah Pindah</option>
            </select>
            <input v-model="newMember.kelas" placeholder="Kelas (cth: XI IPA 1)" class="field" />
          </div>
          <div class="grid grid-cols-2 gap-2">
            <input v-model="newMember.ig" placeholder="Instagram (tanpa @)" class="field" />
            <input v-model="newMember.tiktok" placeholder="TikTok (tanpa @)" class="field" />
          </div>
          <input v-model="newMember.quote" placeholder="Kutipan singkat" class="field" />
          <textarea v-model="newMember.funFact" rows="2" placeholder="Fakta singkat" class="field resize-none" />
          <input v-model="newMember.photoUrl" type="url" placeholder="URL foto (opsional)" class="field" />
          <button type="submit" class="btn btn-primary w-full">
            <Plus :size="15" /> Tambah ke direktori
          </button>
        </form>
      </div>

      <div class="lg:col-span-3 space-y-3">
        <article
          v-for="m in store.members"
          :key="m.id"
          class="apple-glass p-4 flex flex-wrap items-center justify-between gap-3"
        >
          <div class="flex items-center gap-3">
            <img
              v-if="m.photoUrl"
              :src="m.photoUrl"
              :alt="m.nama"
              class="w-10 h-10 rounded-full object-cover border border-white"
            />
            <span
              v-else
              class="w-10 h-10 rounded-full bg-white/85 border border-white text-cerulean-deep grid place-items-center text-xs font-bold"
            >
              {{ m.nama.charAt(0).toUpperCase() }}
            </span>
            <div>
              <h3 class="font-bold text-deep-slate text-sm">
                {{ m.nama }} <span class="text-slate-mist font-normal">({{ m.panggilan }})</span>
              </h3>
              <p class="text-xs text-slate-mist">{{ m.asalDaerah }} · {{ m.asrama }} · {{ m.kelas }}</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <span
              class="px-2.5 py-0.5 rounded-full text-xs font-semibold"
              :class="m.status === 'approved' ? 'bg-emerald-500/12 text-emerald-800' : 'bg-amber-500/14 text-amber-900'"
            >
              {{ m.status === 'approved' ? 'Disetujui' : 'Menunggu' }}
            </span>
            <button
              v-if="m.status !== 'approved'"
              type="button"
              class="w-8 h-8 rounded-full grid place-items-center text-emerald-700 hover:bg-emerald-500/10"
              aria-label="Setujui profil"
              @click="runAction(() => store.adminUpdate('members', m.id, { status: 'approved' }), 'Profil disetujui.')"
            >
              <Check :size="16" />
            </button>
            <button
              type="button"
              class="w-8 h-8 rounded-full grid place-items-center text-rose-600 hover:bg-rose-500/10"
              aria-label="Hapus profil"
              @click="runAction(() => store.adminDelete('members', m.id), 'Profil dihapus.')"
            >
              <Trash2 :size="15" />
            </button>
          </div>
        </article>
        <p v-if="!store.members.length" class="text-sm text-slate-mist py-6 text-center">
          Belum ada data anggota. Tambah dari formulir di samping.
        </p>
      </div>
    </section>

    <!-- GALERI / MEMORY VAULT ADMIN -->
    <AdminVaultTab
      v-if="activeTab === 'galeri'"
      @notice="showNotice"
      @error="(m) => showError(m)"
    />

    <!-- ANNOUNCEMENTS + COUNTDOWN -->
    <section v-if="activeTab === 'info'" class="grid gap-5 lg:grid-cols-2">
      <div class="space-y-5">
        <div class="apple-glass p-6 h-fit">
          <h2 class="font-bold text-base text-deep-slate mb-4 flex items-center gap-2">
            <Bell :size="16" class="text-cerulean-deep" /> Buat pengumuman
          </h2>
          <form class="space-y-3" @submit.prevent="addAnnouncement">
            <input v-model="newAnnouncement.judul" required placeholder="Judul pengumuman" class="field" />
            <textarea v-model="newAnnouncement.isi" rows="3" placeholder="Isi pengumuman" class="field resize-none" />
            <div class="flex gap-3 items-center">
              <select v-model="newAnnouncement.kategori" class="field !w-auto">
                <option>Penting</option>
                <option>Nyawit</option>
                <option>Random</option>
                <option>Umum</option>
              </select>
              <label class="flex items-center gap-2 text-sm text-slate-body">
                <input v-model="newAnnouncement.pinned" type="checkbox" class="w-4 h-4 accent-[#0071e3]" /> Sematkan
              </label>
            </div>
            <button type="submit" class="btn btn-primary w-full">
              <Plus :size="15" /> Terbitkan pengumuman
            </button>
          </form>
        </div>

        <div class="apple-glass p-6">
          <h2 class="font-bold text-base text-deep-slate mb-4">Daftar pengumuman</h2>
          <div class="space-y-2">
            <div
              v-for="a in store.announcements"
              :key="a.id"
              class="apple-tile flex items-center justify-between gap-2 px-3.5 py-2.5"
            >
              <span class="text-sm text-deep-slate">
                <b>{{ a.judul }}</b>
                <span v-if="a.pinned" class="text-cerulean-deep text-xs"> · disematkan</span>
              </span>
              <button
                type="button"
                class="w-8 h-8 rounded-full grid place-items-center text-rose-600 hover:bg-rose-500/10"
                aria-label="Hapus pengumuman"
                @click="runAction(() => store.adminDelete('announcements', a.id), 'Pengumuman dihapus.')"
              >
                <Trash2 :size="14" />
              </button>
            </div>
            <p v-if="!store.announcements.length" class="text-xs text-slate-mist">Belum ada pengumuman.</p>
          </div>
        </div>
      </div>

      <AdminCountdownCard @notice="showNotice" @error="(m) => showError(m)" />
    </section>

    <!-- POLLS ADMIN -->
    <section v-if="activeTab === 'polls'" class="grid gap-5 lg:grid-cols-5">
      <div class="apple-glass p-6 lg:col-span-2 h-fit">
        <h2 class="font-bold text-base text-deep-slate mb-4 flex items-center gap-2">
          <Trophy :size="16" class="text-cerulean-deep" /> Buat voting baru
        </h2>
        <form class="space-y-3" @submit.prevent="createPoll">
          <select v-model="newPoll.type" class="field">
            <option value="award">Nevua Awards</option>
            <option value="poll">Polling Cepat</option>
          </select>
          <input v-model="newPoll.title" required placeholder="Judul (contoh: Ter-kalem)" class="field" />
          <textarea v-model="newPoll.desc" rows="2" placeholder="Deskripsi singkat" class="field resize-none" />
          <input v-model="newPoll.options" required placeholder="Pilihan, pisahkan dengan koma" class="field" />
          <button type="submit" class="btn btn-primary w-full">
            <Plus :size="15" /> Buka voting
          </button>
        </form>
      </div>

      <div class="lg:col-span-3 space-y-3">
        <article
          v-for="p in store.polls"
          :key="p.id"
          class="apple-glass p-5 flex flex-wrap items-center justify-between gap-3"
        >
          <div>
            <span class="text-xs font-semibold text-cerulean-deep">
              {{ p.type === 'award' ? 'Award' : 'Polling' }}
            </span>
            <h3 class="font-bold text-deep-slate">{{ p.title }}</h3>
            <p class="text-xs text-slate-mist tabular-nums">
              {{ Object.values(p.votes).reduce((a, b) => a + b, 0) }} suara
              <span v-if="p.creatorName"> · oleh {{ p.creatorName }}</span>
            </p>
          </div>
          <div class="flex gap-2">
            <button
              type="button"
              class="btn !py-1.5 !px-3.5 text-xs"
              :class="p.status === 'open' ? 'bg-amber-500/15 text-amber-900 hover:bg-amber-500/25' : 'bg-emerald-500/15 text-emerald-800 hover:bg-emerald-500/25'"
              @click="runAction(() => store.adminUpdate('polls', p.id, { status: p.status === 'open' ? 'closed' : 'open' }), 'Status voting diperbarui.')"
            >
              <RotateCcw v-if="p.status === 'closed'" :size="13" />
              {{ p.status === 'open' ? 'Tutup' : 'Buka lagi' }}
            </button>
            <button
              type="button"
              class="w-9 h-9 rounded-full grid place-items-center text-rose-600 hover:bg-rose-500/10"
              aria-label="Hapus voting"
              @click="runAction(() => store.adminDelete('polls', p.id), 'Voting dihapus.')"
            >
              <Trash2 :size="15" />
            </button>
          </div>
        </article>
        <p v-if="!store.polls.length" class="text-sm text-slate-mist py-6 text-center">Belum ada voting.</p>
      </div>
    </section>

    <!-- WALL MODERATION -->
    <section v-if="activeTab === 'wall'" class="space-y-4">
      <h2 class="font-bold text-base text-deep-slate">Menunggu persetujuan</h2>
      <article v-for="w in store.pendingWall" :key="w.id" class="apple-glass p-5">
        <p class="text-sm text-deep-slate mb-3">{{ w.message }}</p>
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="text-xs text-slate-mist space-y-0.5">
            <p>
              Tampil publik: <b class="text-deep-slate">{{ w.authorName }}</b>
              <span v-if="w.anonymous" class="text-amber-700"> (anonim)</span>
            </p>
            <p v-if="realAuthor(w).uid">
              Penulis asli: <b class="text-deep-slate">{{ realAuthor(w).name }}</b> · UID:
              <code>{{ realAuthor(w).uid }}</code> · {{ fmtDate(w.createdAt) }}
            </p>
          </div>
          <div class="flex gap-2">
            <button
              type="button"
              class="btn !py-1.5 !px-3.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs"
              @click="runAction(() => store.approveWallPost(w.id), 'Pesan disetujui.')"
            >
              <Check :size="14" /> Setujui
            </button>
            <button
              type="button"
              class="btn !py-1.5 !px-3.5 bg-rose-600 hover:bg-rose-700 text-white text-xs"
              @click="runAction(() => store.rejectWallPost(w.id), 'Pesan ditolak.')"
            >
              <X :size="14" /> Tolak
            </button>
          </div>
        </div>
      </article>
      <p v-if="!store.pendingWall.length" class="text-slate-mist text-sm py-3">
        Tidak ada pesan yang menunggu moderasi.
      </p>

      <h2 class="font-bold text-base text-deep-slate pt-4">Sudah disetujui</h2>
      <article
        v-for="w in store.approvedWall"
        :key="w.id"
        class="apple-glass p-4 flex items-center justify-between gap-4"
      >
        <div class="text-sm">
          <p class="text-deep-slate">{{ w.message }}</p>
          <p class="text-xs text-slate-mist mt-1">
            {{ w.authorName }}
            <span v-if="w.anonymous && realAuthor(w).uid"> ({{ realAuthor(w).name }})</span>
            · {{ fmtDate(w.createdAt) }}
          </p>
        </div>
        <button
          type="button"
          class="w-9 h-9 rounded-full grid place-items-center text-rose-600 hover:bg-rose-500/10 shrink-0"
          title="Hapus"
          aria-label="Hapus pesan"
          @click="runAction(() => store.rejectWallPost(w.id), 'Pesan dihapus.')"
        >
          <Trash2 :size="16" />
        </button>
      </article>
    </section>

    <!-- NOTES MODERATION + ADD -->
    <section v-if="activeTab === 'notes'" class="grid gap-5 lg:grid-cols-5">
      <div class="apple-glass p-6 lg:col-span-2 h-fit">
        <h2 class="font-bold text-base text-deep-slate mb-4 flex items-center gap-2">
          <School :size="16" class="text-cerulean-deep" /> Tambah materi belajar
        </h2>
        <form class="space-y-3" @submit.prevent="addNote">
          <input v-model="newNote.judul" required placeholder="Judul rangkuman / kisi-kisi" class="field" />
          <div class="grid grid-cols-2 gap-2">
            <input v-model="newNote.mapel" required placeholder="Mata pelajaran" class="field" />
            <select v-model="newNote.jenjang" class="field">
              <option>X</option>
              <option>XI</option>
              <option>XII</option>
            </select>
          </div>
          <input v-model="newNote.uploader" placeholder="Nama penyusun / pengunggah" class="field" />
          <input v-model="newNote.driveUrl" required type="url" placeholder="Link Google Drive" class="field" />
          <button type="submit" class="btn btn-primary w-full">
            <Plus :size="15" /> Tambah ke arsip
          </button>
        </form>
      </div>

      <div class="lg:col-span-3 space-y-4">
        <div v-if="store.pendingNotes.length" class="space-y-3">
          <h2 class="font-bold text-sm text-deep-slate">Menunggu persetujuan</h2>
          <article
            v-for="n in store.pendingNotes"
            :key="n.id"
            class="apple-glass p-4 flex flex-wrap items-center justify-between gap-3"
          >
            <div>
              <h3 class="font-bold text-deep-slate text-sm">{{ n.judul }}</h3>
              <p class="text-xs text-slate-mist mt-0.5">{{ n.mapel }} · Kelas {{ n.jenjang }} · oleh {{ n.uploader }}</p>
            </div>
            <div class="flex gap-2">
              <button
                type="button"
                class="btn !py-1.5 !px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs"
                @click="runAction(() => store.approveNote(n.id), 'Materi disetujui.')"
              >
                <Check :size="14" /> Setujui
              </button>
              <button
                type="button"
                class="btn !py-1.5 !px-3 bg-rose-600 hover:bg-rose-700 text-white text-xs"
                @click="runAction(() => store.rejectNote(n.id), 'Materi ditolak.')"
              >
                <X :size="14" /> Tolak
              </button>
            </div>
          </article>
        </div>

        <div class="space-y-3">
          <h2 class="font-bold text-sm text-deep-slate">Materi aktif</h2>
          <article
            v-for="n in store.approvedNotes"
            :key="n.id"
            class="apple-glass p-4 flex items-center justify-between gap-3"
          >
            <div>
              <h3 class="font-bold text-deep-slate text-sm">{{ n.judul }}</h3>
              <p class="text-xs text-slate-mist mt-0.5">{{ n.mapel }} · Kelas {{ n.jenjang }} · oleh {{ n.uploader }}</p>
            </div>
            <button
              type="button"
              class="w-8 h-8 rounded-full grid place-items-center text-rose-600 hover:bg-rose-500/10 shrink-0"
              aria-label="Hapus materi"
              @click="runAction(() => store.adminDelete('notes', n.id), 'Materi dihapus.')"
            >
              <Trash2 :size="15" />
            </button>
          </article>
          <p v-if="!store.approvedNotes.length" class="text-sm text-slate-mist py-4">Belum ada materi aktif.</p>
        </div>
      </div>
    </section>

    <!-- LAPAK ADMIN -->
    <section v-if="activeTab === 'lapak'" class="grid gap-5 lg:grid-cols-5">
      <div class="apple-glass p-6 lg:col-span-2 h-fit">
        <h2 class="font-bold text-base text-deep-slate mb-4 flex items-center gap-2">
          <Store :size="16" class="text-cerulean-deep" /> Tambah item lapak
        </h2>
        <form class="space-y-2.5" @submit.prevent="addLapak">
          <select v-model="newLapak.kategori" class="field">
            <option value="merch">Official Merch Angkatan</option>
            <option value="usaha">Usaha dan Jasa Anak Nevua</option>
          </select>
          <input v-model="newLapak.nama" required placeholder="Nama barang / jasa" class="field" />
          <textarea v-model="newLapak.deskripsi" rows="2" placeholder="Deskripsi singkat" class="field resize-none" />
          <div class="grid grid-cols-2 gap-2">
            <input v-model.number="newLapak.harga" required type="number" min="0" placeholder="Harga (Rp)" class="field" />
            <input v-model="newLapak.stok" placeholder="Stok (Tersedia / Terbatas)" class="field" />
          </div>
          <div class="grid grid-cols-2 gap-2">
            <input v-model="newLapak.penjual" placeholder="Nama penjual" class="field" />
            <input v-model="newLapak.wa" required placeholder="WA (62812...)" class="field" />
          </div>
          <input v-model="newLapak.photoUrl" type="url" placeholder="URL foto (opsional)" class="field" />
          <button type="submit" class="btn btn-primary w-full">
            <Plus :size="15" /> Tambah ke lapak
          </button>
        </form>
      </div>

      <div class="lg:col-span-3 space-y-3">
        <article
          v-for="l in store.lapak"
          :key="l.id"
          class="apple-glass p-4 flex flex-wrap items-center justify-between gap-3"
        >
          <div class="flex items-center gap-3">
            <img
              v-if="l.photoUrl"
              :src="l.photoUrl"
              :alt="l.nama"
              class="w-10 h-10 rounded-xl object-cover border border-white"
            />
            <div>
              <h3 class="font-bold text-deep-slate text-sm">{{ l.nama }}</h3>
              <p class="text-xs text-slate-mist">{{ l.penjual }} · {{ l.kategori === 'merch' ? 'Merch' : 'Usaha' }}</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <span
              class="px-2.5 py-0.5 rounded-full text-xs font-semibold"
              :class="l.status === 'approved' ? 'bg-emerald-500/12 text-emerald-800' : 'bg-amber-500/14 text-amber-900'"
            >
              {{ l.status === 'approved' ? 'Disetujui' : 'Menunggu' }}
            </span>
            <button
              v-if="l.status !== 'approved'"
              type="button"
              class="w-8 h-8 rounded-full grid place-items-center text-emerald-700 hover:bg-emerald-500/10"
              aria-label="Setujui item lapak"
              @click="runAction(() => store.adminUpdate('lapak', l.id, { status: 'approved' }), 'Item disetujui.')"
            >
              <Check :size="16" />
            </button>
            <button
              type="button"
              class="w-8 h-8 rounded-full grid place-items-center text-rose-600 hover:bg-rose-500/10"
              aria-label="Hapus item lapak"
              @click="runAction(() => store.adminDelete('lapak', l.id), 'Item dihapus.')"
            >
              <Trash2 :size="15" />
            </button>
          </div>
        </article>
        <p v-if="!store.lapak.length" class="text-sm text-slate-mist py-6 text-center">Belum ada item lapak.</p>
      </div>
    </section>

    <!-- SOUNDTRACK ADMIN -->
    <section v-if="activeTab === 'sound'" class="grid gap-5 lg:grid-cols-2">
      <div class="apple-glass p-6 h-fit">
        <h2 class="font-bold text-base text-deep-slate mb-4 flex items-center gap-2">
          <Music :size="16" class="text-cerulean-deep" /> Tautan embed playlist
        </h2>
        <form class="space-y-3" @submit.prevent="saveSound">
          <label class="block">
            <span class="text-xs font-semibold text-slate-body">URL embed Spotify</span>
            <input v-model="soundForm.spotifyEmbed" type="url" placeholder="https://open.spotify.com/embed/playlist/..." class="mt-1 field" />
          </label>
          <label class="block">
            <span class="text-xs font-semibold text-slate-body">URL embed YouTube</span>
            <input v-model="soundForm.youtubeEmbed" type="url" placeholder="https://www.youtube.com/embed/videoseries?list=..." class="mt-1 field" />
          </label>
          <button type="submit" class="btn btn-primary">Simpan tautan</button>
        </form>
      </div>

      <div class="apple-glass p-6 space-y-4">
        <h2 class="font-bold text-base text-deep-slate">Catatan lagu</h2>
        <form class="space-y-2.5" @submit.prevent="addSongMemory">
          <input v-model="newSongMemory.judul" required placeholder="Judul lagu" class="field" />
          <textarea v-model="newSongMemory.cerita" required rows="2" placeholder="Cerita singkat tentang lagu ini" class="field resize-none" />
          <button type="submit" class="btn btn-primary w-full">
            <Plus :size="15" /> Tambah catatan lagu
          </button>
        </form>

        <div class="space-y-2 pt-2">
          <div
            v-for="m in soundForm.memories"
            :key="m.id"
            class="apple-tile flex items-center justify-between gap-2 px-3.5 py-2.5"
          >
            <div class="min-w-0">
              <p class="text-sm font-semibold text-deep-slate truncate">{{ m.judul }}</p>
              <p class="text-xs text-slate-mist truncate">{{ m.cerita }}</p>
            </div>
            <button
              type="button"
              class="w-8 h-8 rounded-full grid place-items-center text-rose-600 hover:bg-rose-500/10 shrink-0"
              aria-label="Hapus catatan lagu"
              @click="removeSongMemory(m.id)"
            >
              <Trash2 :size="14" />
            </button>
          </div>
          <p v-if="!soundForm.memories.length" class="text-xs text-slate-mist">Belum ada catatan lagu.</p>
        </div>
      </div>

      <div class="apple-glass p-6 space-y-3 lg:col-span-2">
        <h2 class="font-bold text-base text-deep-slate">
          Playlist menunggu persetujuan ({{ store.pendingSoundtrackPlaylists.length }})
        </h2>
        <article
          v-for="playlist in store.pendingSoundtrackPlaylists"
          :key="playlist.id"
          class="apple-tile flex flex-wrap items-center justify-between gap-3 p-3.5"
        >
          <div class="min-w-0">
            <p class="font-semibold text-sm text-deep-slate">{{ playlist.title }}</p>
            <p class="text-xs text-slate-mist capitalize">{{ playlist.platform }} · {{ playlist.submittedBy }}</p>
            <a
              :href="playlist.embedUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="text-xs text-cerulean-deep hover:underline"
            >
              Buka playlist
            </a>
          </div>
          <div class="flex items-center gap-2">
            <button
              type="button"
              class="w-9 h-9 rounded-full grid place-items-center text-emerald-700 hover:bg-emerald-500/10"
              aria-label="Setujui playlist"
              @click="runAction(() => store.adminUpdate('soundtrackPlaylists', playlist.id, { status: 'approved' }), 'Playlist disetujui.')"
            >
              <Check :size="16" />
            </button>
            <button
              type="button"
              class="w-9 h-9 rounded-full grid place-items-center text-rose-600 hover:bg-rose-500/10"
              aria-label="Tolak playlist"
              @click="runAction(() => store.adminDelete('soundtrackPlaylists', playlist.id), 'Playlist ditolak dan dihapus.')"
            >
              <X :size="16" />
            </button>
          </div>
        </article>
        <p v-if="!store.pendingSoundtrackPlaylists.length" class="text-sm text-slate-mist">
          Tidak ada playlist yang menunggu persetujuan.
        </p>
      </div>

      <div class="apple-glass p-6 space-y-3 lg:col-span-2">
        <h2 class="font-bold text-base text-deep-slate">
          Playlist anggota yang sedang tayang ({{ store.approvedSoundtrackPlaylists.length }})
        </h2>
        <article
          v-for="playlist in store.approvedSoundtrackPlaylists"
          :key="playlist.id"
          class="apple-tile flex flex-wrap items-center justify-between gap-3 p-3.5"
        >
          <div class="min-w-0">
            <p class="font-semibold text-sm text-deep-slate">{{ playlist.title }}</p>
            <p class="text-xs text-slate-mist capitalize">{{ playlist.platform }} · {{ playlist.submittedBy }}</p>
          </div>
          <button
            type="button"
            class="btn !py-1.5 !px-3 bg-rose-600 hover:bg-rose-700 text-white text-xs"
            aria-label="Tarik playlist dari publik"
            @click="runAction(() => store.adminDelete('soundtrackPlaylists', playlist.id), 'Playlist ditarik dari publik.')"
          >
            <Trash2 :size="14" /> Tarik dari publik
          </button>
        </article>
        <p v-if="!store.approvedSoundtrackPlaylists.length" class="text-sm text-slate-mist">
          Belum ada playlist anggota yang tayang.
        </p>
      </div>
    </section>
  </div>
</template>

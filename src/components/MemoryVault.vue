<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { Calendar, Clock, ExternalLink, FolderOpen, FolderPlus, Loader2, X } from 'lucide-vue-next'
import { useNevuaStore } from '../stores/nevua'
import { isValidHttpUrl, safeHttpUrl } from '../utils/url'
import type { Category } from '../types'

const store = useNevuaStore()
const activeCat = ref<'Semua' | Category>('Semua')
const lightbox = ref<{ src: string; alt: string } | null>(null)
const showForm = ref(false)
const submitting = ref(false)
const formError = ref('')
const sentNotice = ref('')

const cats: ('Semua' | Category)[] = ['Semua', 'Rihlah', 'Classmeeting', 'Momen Asrama', 'Kegiatan Ma’had']
const albumCats: Category[] = ['Rihlah', 'Classmeeting', 'Momen Asrama', 'Kegiatan Ma’had']

const form = ref({
  judul: '',
  kategori: 'Rihlah' as Category,
  tanggal: '',
  driveUrl: '',
  deskripsi: '',
  photosText: '',
})

const vaultContent = computed(() => store.siteContent.memoryVault)
const sharedDriveHref = computed(() => safeHttpUrl(vaultContent.value.sharedDriveUrl))

const sortedApproved = computed(() =>
  [...store.approvedAlbums].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)),
)

const filtered = computed(() =>
  activeCat.value === 'Semua'
    ? sortedApproved.value
    : sortedApproved.value.filter((a) => a.kategori === activeCat.value),
)

async function submitDrive() {
  formError.value = ''
  if (!form.value.judul.trim()) {
    formError.value = 'Isi judul album atau kegiatan terlebih dahulu.'
    return
  }
  if (!isValidHttpUrl(form.value.driveUrl)) {
    formError.value = 'Masukkan tautan Google Drive yang valid (diawali http:// atau https://).'
    return
  }
  const highlights = form.value.photosText
    .split(/[\n,]+/)
    .map((u) => u.trim())
    .filter((u) => isValidHttpUrl(u))

  submitting.value = true
  try {
    const isDirect = store.demoMode || store.isAdmin
    await store.submitAlbum({
      judul: form.value.judul,
      deskripsi: form.value.deskripsi,
      kategori: form.value.kategori,
      tanggal: form.value.tanggal,
      driveUrl: form.value.driveUrl,
      highlights,
    })
    form.value = {
      judul: '',
      kategori: 'Rihlah',
      tanggal: '',
      driveUrl: '',
      deskripsi: '',
      photosText: '',
    }
    showForm.value = false
    sentNotice.value = isDirect
      ? 'Album dan tautan Drive berhasil ditambahkan ke Memory Vault.'
      : 'Tautan Drive terkirim. Album akan tampil setelah disetujui admin.'
    window.setTimeout(() => (sentNotice.value = ''), 4500)
  } catch (err) {
    console.error('Gagal mengirim link Drive', err)
    formError.value = 'Gagal mengirim tautan Drive. Periksa koneksi atau coba ulangi.'
  } finally {
    submitting.value = false
  }
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') lightbox.value = null
}
onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="pt-26 pb-8 max-w-5xl mx-auto px-4">
    <header class="flex flex-wrap items-end justify-between gap-4 mb-7">
      <div class="max-w-2xl">
        <p class="text-xs font-semibold uppercase tracking-[0.08em] text-cerulean-deep">
          {{ vaultContent.eyebrow }}
        </p>
        <h1 class="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-deep-slate mt-1">
          {{ vaultContent.title }}
        </h1>
        <p class="text-sm sm:text-base text-slate-body mt-1.5">
          {{ vaultContent.description }}
        </p>
      </div>
      <button
        v-if="store.isMember"
        type="button"
        class="btn btn-primary"
        @click="showForm = !showForm; formError = ''"
      >
        <FolderPlus :size="15" /> {{ showForm ? 'Tutup formulir' : 'Tambah link Drive' }}
      </button>
    </header>

    <!-- Catatan & Link Drive Utama dari Admin -->
    <div
      v-if="vaultContent.adminNote || sharedDriveHref"
      class="apple-glass p-5 mb-6 flex flex-wrap items-center justify-between gap-4"
    >
      <p
        v-if="vaultContent.adminNote"
        class="text-sm text-deep-slate leading-relaxed whitespace-pre-line flex-1 min-w-[220px]"
      >
        {{ vaultContent.adminNote }}
      </p>
      <a
        v-if="sharedDriveHref"
        :href="sharedDriveHref"
        target="_blank"
        rel="noopener"
        class="btn btn-ghost !py-2 !px-4 text-xs shrink-0"
      >
        <ExternalLink :size="13" /> {{ vaultContent.sharedDriveLabel || 'Buka Folder Google Drive Utama' }}
      </a>
    </div>

    <!-- Ajakan masuk bagi tamu / anggota belum terverifikasi -->
    <div
      v-if="!store.isMember"
      class="apple-glass !rounded-2xl p-4 sm:p-5 mb-6 flex flex-wrap items-center justify-between gap-3"
    >
      <p class="text-sm text-deep-slate">
        Punya dokumentasi kegiatan? Masuk sebagai anggota terverifikasi untuk menambahkan link Google Drive.
      </p>
      <button type="button" class="btn btn-primary !py-1.5 !px-4 text-xs" @click="store.authModalOpen = true">
        Masuk
      </button>
    </div>

    <p
      v-if="sentNotice"
      class="max-w-2xl mb-6 px-4 py-3 rounded-2xl bg-emerald-50/90 border border-emerald-200 text-emerald-800 text-sm"
    >
      {{ sentNotice }}
    </p>

    <!-- Formulir Anggota: Tambah Link Google Drive -->
    <Transition name="fade">
      <form
        v-if="showForm"
        class="apple-glass p-6 max-w-2xl mb-7 grid gap-3 sm:grid-cols-2"
        @submit.prevent="submitDrive"
      >
        <div
          v-if="formError"
          class="sm:col-span-2 p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium"
        >
          {{ formError }}
        </div>
        <label class="block sm:col-span-2">
          <span class="text-xs font-semibold text-slate-body">Judul kegiatan / album</span>
          <input v-model="form.judul" required placeholder="Contoh: Rihlah ke Pantai & Villa" class="mt-1 field" />
        </label>
        <label class="block">
          <span class="text-xs font-semibold text-slate-body">Kategori</span>
          <select v-model="form.kategori" class="mt-1 field">
            <option v-for="c in albumCats" :key="c" :value="c">{{ c }}</option>
          </select>
        </label>
        <label class="block">
          <span class="text-xs font-semibold text-slate-body">Tanggal kegiatan</span>
          <input v-model="form.tanggal" placeholder="Contoh: 12 Maret 2026" class="mt-1 field" />
        </label>
        <label class="block sm:col-span-2">
          <span class="text-xs font-semibold text-slate-body">Tautan Google Drive</span>
          <input
            v-model="form.driveUrl"
            required
            type="url"
            placeholder="https://drive.google.com/drive/folders/..."
            class="mt-1 field"
          />
        </label>
        <label class="block sm:col-span-2">
          <span class="text-xs font-semibold text-slate-body">Cerita atau catatan singkat (opsional)</span>
          <textarea
            v-model="form.deskripsi"
            rows="2"
            placeholder="Tulis keterangan atau momen penting di album ini"
            class="mt-1 field resize-none"
          />
        </label>
        <label class="block sm:col-span-2">
          <span class="text-xs font-semibold text-slate-body">URL foto cuplikan (opsional)</span>
          <textarea
            v-model="form.photosText"
            rows="2"
            placeholder="1 URL foto per baris untuk preview di kartu (boleh dikosongkan)"
            class="mt-1 field resize-none"
          />
        </label>
        <div class="sm:col-span-2 flex justify-end gap-2 pt-1">
          <button type="button" class="btn btn-ghost" @click="showForm = false">Batal</button>
          <button type="submit" :disabled="submitting" class="btn btn-primary disabled:opacity-60">
            <Loader2 v-if="submitting" :size="15" class="animate-spin" />
            Kirim link Drive
          </button>
        </div>
      </form>
    </Transition>

    <!-- Kiriman pending milik anggota sendiri -->
    <div v-if="store.isMember && !store.isAdmin && store.myPendingAlbums.length" class="mb-7 space-y-2.5">
      <p class="text-xs font-semibold text-slate-mist flex items-center gap-1.5">
        <Clock :size="13" class="text-amber-700" /> Tautan Drive kamu yang menunggu persetujuan admin
      </p>
      <div class="grid gap-3 sm:grid-cols-2">
        <div
          v-for="p in store.myPendingAlbums"
          :key="p.id"
          class="apple-tile px-4 py-3 flex items-center justify-between gap-3"
        >
          <div class="min-w-0">
            <p class="text-sm font-bold text-deep-slate truncate">{{ p.judul }}</p>
            <p class="text-xs text-slate-mist truncate">{{ p.kategori }} · {{ p.tanggal }}</p>
          </div>
          <span class="shrink-0 px-2.5 py-0.5 rounded-full bg-amber-500/14 text-amber-900 text-[11px] font-semibold">
            Menunggu
          </span>
        </div>
      </div>
    </div>

    <div class="flex flex-wrap gap-2 mb-7">
      <button
        v-for="c in cats"
        :key="c"
        type="button"
        class="chip"
        :aria-pressed="activeCat === c"
        @click="activeCat = c"
      >
        {{ c }}
      </button>
    </div>

    <TransitionGroup name="filter" tag="div" class="relative grid gap-5 md:grid-cols-2">
      <article v-for="a in filtered" :key="a.id" class="apple-glass p-3 updraft group flex flex-col">
        <button
          v-if="a.highlights?.[0]"
          type="button"
          class="zoom-frame block w-full aspect-[16/10] rounded-[18px] bg-white/40 text-left"
          :aria-label="`Perbesar foto ${a.judul}`"
          @click="lightbox = { src: a.highlights[0], alt: a.judul }"
        >
          <img :src="a.highlights[0]" :alt="a.judul" class="w-full h-full object-cover" />
        </button>
        <div
          v-else
          class="w-full aspect-[16/10] rounded-[18px] bg-gradient-to-br from-sky-mist via-white/75 to-horizon/65 border border-white/80 flex flex-col items-center justify-center gap-2 p-4 text-center"
        >
          <span class="w-11 h-11 rounded-2xl bg-white/90 border border-white text-cerulean-deep grid place-items-center shadow-xs">
            <FolderOpen :size="20" />
          </span>
          <span class="text-xs font-semibold text-deep-slate">Album Google Drive</span>
          <span class="text-[11px] text-slate-mist">Dokumentasi tersimpan di Google Drive</span>
        </div>

        <div class="p-3 pt-4 flex-1 flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between gap-2 text-xs text-slate-mist mb-2">
              <span class="px-2.5 py-0.5 rounded-full bg-cerulean/10 text-horizon-blue font-semibold">
                {{ a.kategori }}
              </span>
              <span class="inline-flex items-center gap-1 tabular-nums">
                <Calendar :size="12" /> {{ a.tanggal }}
              </span>
            </div>
            <h2 class="text-lg font-bold tracking-[-0.02em] text-deep-slate">{{ a.judul }}</h2>
            <p v-if="a.deskripsi" class="text-[13.5px] text-slate-body mt-1.5 leading-relaxed whitespace-pre-line">
              {{ a.deskripsi }}
            </p>
            <p v-if="a.uploader" class="text-xs text-slate-mist mt-1.5">
              Ditambahkan oleh {{ a.uploader }}
            </p>

            <div v-if="a.highlights.length > 1" class="flex gap-2 mt-3.5">
              <button
                v-for="(h, hi) in a.highlights.slice(1, 4)"
                :key="hi"
                type="button"
                class="zoom-frame w-16 h-12 rounded-xl border border-white overflow-hidden shadow-xs"
                :aria-label="`Lihat cuplikan ${hi + 2} dari ${a.judul}`"
                @click="lightbox = { src: h, alt: `${a.judul} foto ${hi + 2}` }"
              >
                <img :src="h" :alt="`${a.judul} foto ${hi + 2}`" class="w-full h-full object-cover" />
              </button>
            </div>
          </div>

          <div v-if="safeHttpUrl(a.driveUrl)" class="mt-4 pt-3.5 border-t border-black/6">
            <a
              :href="safeHttpUrl(a.driveUrl)"
              target="_blank"
              rel="noopener"
              class="btn btn-ghost !py-2 !px-4 text-xs"
            >
              <ExternalLink :size="13" /> Buka album asli di Google Drive
            </a>
          </div>
        </div>
      </article>
    </TransitionGroup>

    <p v-if="!filtered.length" class="text-center text-sm text-slate-mist py-16">
      {{ store.approvedAlbums.length ? 'Belum ada album untuk kategori ini.' : 'Belum ada album kegiatan.' }}
    </p>

    <Teleport to="body">
      <Transition name="fade">
        <div
          v-if="lightbox"
          class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-black/75 backdrop-blur-xl"
          role="dialog"
          aria-modal="true"
          @click="lightbox = null"
        >
          <button
            type="button"
            class="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/15 backdrop-blur-md text-white hover:bg-white/25 grid place-items-center"
            aria-label="Tutup tampilan foto"
            @click="lightbox = null"
          >
            <X :size="20" />
          </button>
          <img
            :src="lightbox.src"
            :alt="lightbox.alt"
            class="max-w-4xl max-h-[85vh] w-auto rounded-[22px] object-contain shadow-2xl pop-in"
            @click.stop
          />
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

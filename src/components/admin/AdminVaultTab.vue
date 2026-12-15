<script setup lang="ts">
import { computed, ref } from 'vue'
import { Check, ExternalLink, FilePenLine, FolderOpen, Image as ImageIcon, Pencil, Plus, Save, Trash2, X } from 'lucide-vue-next'
import { useNevuaStore } from '../../stores/nevua'
import { isValidHttpUrl, safeHttpUrl } from '../../utils/url'
import type { Album, Category } from '../../types'

const emit = defineEmits<{
  (e: 'notice', msg: string): void
  (e: 'error', msg: string): void
  (e: 'openContent'): void
}>()

const store = useNevuaStore()
const albumCats: Category[] = ['Rihlah', 'Classmeeting', 'Momen Asrama', 'Kegiatan Ma’had']
const editingId = ref<string | null>(null)
const saving = ref(false)

const form = ref({
  judul: '',
  kategori: 'Rihlah' as Category,
  tanggal: '',
  driveUrl: '',
  deskripsi: '',
  photosText: '',
})

const sortedApproved = computed(() =>
  [...store.approvedAlbums].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)),
)

function resetForm() {
  editingId.value = null
  form.value = {
    judul: '',
    kategori: 'Rihlah',
    tanggal: '',
    driveUrl: '',
    deskripsi: '',
    photosText: '',
  }
}

function startEdit(a: Album) {
  editingId.value = a.id
  form.value = {
    judul: a.judul,
    kategori: a.kategori,
    tanggal: a.tanggal,
    driveUrl: a.driveUrl || '',
    deskripsi: a.deskripsi || '',
    photosText: (a.highlights || []).join('\n'),
  }
}

async function saveAlbum() {
  if (!form.value.judul.trim()) {
    emit('error', 'Judul album atau kegiatan harus diisi.')
    return
  }
  const driveUrl = form.value.driveUrl.trim()
  if (driveUrl && !isValidHttpUrl(driveUrl)) {
    emit('error', 'Tautan Google Drive harus berupa URL http:// atau https:// yang valid.')
    return
  }
  const highlights = form.value.photosText
    .split(/[\n,]+/)
    .map((u) => u.trim())
    .filter((u) => isValidHttpUrl(u))

  if (!driveUrl && !highlights.length) {
    emit('error', 'Isi minimal tautan Google Drive atau satu URL foto highlight.')
    return
  }

  const payload = {
    judul: form.value.judul.trim(),
    deskripsi: form.value.deskripsi.trim(),
    kategori: form.value.kategori,
    tanggal:
      form.value.tanggal.trim() ||
      new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
    driveUrl,
    highlights,
  }

  saving.value = true
  try {
    if (editingId.value) {
      await store.adminUpdate('albums', editingId.value, payload)
      emit('notice', 'Album Memory Vault diperbarui.')
    } else {
      await store.adminAdd('albums', {
        ...payload,
        uploader: store.user?.name || 'Admin NEVUA',
        ownerUid: store.user?.uid || '',
        createdAt: Date.now(),
        status: 'approved',
      })
      emit('notice', 'Album Memory Vault ditambahkan.')
    }
    resetForm()
  } catch (err) {
    console.error('Gagal menyimpan album', err)
    emit('error', 'Gagal menyimpan album ke Firestore. Periksa koneksi atau aturan akses.')
  } finally {
    saving.value = false
  }
}

async function runModeration(fn: () => Promise<void>, okMsg: string) {
  try {
    await fn()
    emit('notice', okMsg)
  } catch (err) {
    console.error(okMsg, err)
    emit('error', 'Gagal memperbarui status album.')
  }
}
</script>

<template>
  <section class="grid gap-5 lg:grid-cols-5">
    <div class="apple-glass p-6 lg:col-span-2 h-fit space-y-4">
      <div class="flex items-center justify-between gap-2">
        <h2 class="font-bold text-base text-deep-slate flex items-center gap-2">
          <ImageIcon :size="16" class="text-cerulean-deep" />
          {{ editingId ? 'Edit album Memory Vault' : 'Tambah album Memory Vault' }}
        </h2>
        <button
          v-if="editingId"
          type="button"
          class="btn btn-ghost !py-1 !px-3 text-xs"
          @click="resetForm"
        >
          <X :size="13" /> Batal
        </button>
      </div>

      <form class="space-y-3" @submit.prevent="saveAlbum">
        <input v-model="form.judul" required placeholder="Judul kegiatan" class="field" />
        <div class="grid grid-cols-2 gap-2">
          <select v-model="form.kategori" class="field">
            <option v-for="c in albumCats" :key="c" :value="c">{{ c }}</option>
          </select>
          <input v-model="form.tanggal" placeholder="Tanggal (cth: 12 Maret 2026)" class="field" />
        </div>
        <input
          v-model="form.driveUrl"
          type="url"
          placeholder="Link folder Google Drive (opsional jika ada foto)"
          class="field"
        />
        <textarea
          v-model="form.deskripsi"
          rows="3"
          placeholder="Tulisan / cerita singkat tentang album ini (opsional)"
          class="field resize-y"
        />
        <textarea
          v-model="form.photosText"
          rows="3"
          placeholder="URL foto highlight (opsional, 1 URL per baris, baris pertama jadi sampul)"
          class="field resize-none"
        />
        <button type="submit" :disabled="saving" class="btn btn-primary w-full disabled:opacity-60">
          <Save v-if="editingId" :size="15" />
          <Plus v-else :size="15" />
          {{ editingId ? 'Simpan perubahan' : 'Tambah album' }}
        </button>
      </form>

      <div class="pt-3 border-t border-black/6">
        <button
          type="button"
          class="btn btn-ghost w-full !py-2 text-xs"
          @click="emit('openContent')"
        >
          <FilePenLine :size="13" /> Edit tulisan &amp; catatan halaman Memory Vault
        </button>
      </div>
    </div>

    <div class="lg:col-span-3 space-y-4">
      <!-- Moderasi link Drive kiriman anggota -->
      <div v-if="store.pendingAlbums.length" class="space-y-3">
        <h2 class="font-bold text-sm text-deep-slate">Menunggu persetujuan ({{ store.pendingAlbums.length }})</h2>
        <article
          v-for="a in store.pendingAlbums"
          :key="a.id"
          class="apple-glass p-4 flex flex-wrap items-start justify-between gap-3"
        >
          <div class="min-w-0 flex-1 space-y-1">
            <h3 class="font-bold text-deep-slate text-sm">{{ a.judul }}</h3>
            <p class="text-xs text-slate-mist">
              {{ a.kategori }} · {{ a.tanggal }}
              <span v-if="a.uploader"> · oleh {{ a.uploader }}</span>
            </p>
            <p v-if="a.deskripsi" class="text-xs text-slate-body line-clamp-2">{{ a.deskripsi }}</p>
            <a
              v-if="safeHttpUrl(a.driveUrl)"
              :href="safeHttpUrl(a.driveUrl)"
              target="_blank"
              rel="noopener"
              class="inline-flex items-center gap-1 text-xs font-semibold text-cerulean-deep hover:underline pt-0.5"
            >
              <ExternalLink :size="12" /> Tinjau link Google Drive
            </a>
          </div>
          <div class="flex gap-2 shrink-0">
            <button
              type="button"
              class="btn !py-1.5 !px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs"
              @click="runModeration(() => store.approveAlbum(a.id), 'Album Memory Vault disetujui.')"
            >
              <Check :size="14" /> Setujui
            </button>
            <button
              type="button"
              class="btn !py-1.5 !px-3 bg-rose-600 hover:bg-rose-700 text-white text-xs"
              @click="runModeration(() => store.rejectAlbum(a.id), 'Kiriman album ditolak.')"
            >
              <X :size="14" /> Tolak
            </button>
          </div>
        </article>
      </div>

      <!-- Album aktif -->
      <div class="space-y-3">
        <h2 class="font-bold text-sm text-deep-slate">Album aktif ({{ sortedApproved.length }})</h2>
        <article
          v-for="a in sortedApproved"
          :key="a.id"
          class="apple-glass p-4 flex items-center justify-between gap-3"
        >
          <div class="flex items-center gap-3 min-w-0">
            <img
              v-if="a.highlights?.[0]"
              :src="a.highlights[0]"
              :alt="a.judul"
              class="w-14 h-10 rounded-xl object-cover border border-white shrink-0"
            />
            <span
              v-else
              class="w-14 h-10 rounded-xl bg-sky-mist border border-white text-cerulean-deep grid place-items-center shrink-0"
            >
              <FolderOpen :size="16" />
            </span>
            <div class="min-w-0">
              <h3 class="font-bold text-deep-slate text-sm truncate">{{ a.judul }}</h3>
              <p class="text-xs text-slate-mist truncate">
                {{ a.kategori }} · {{ a.tanggal }}
                <span v-if="a.highlights?.length"> · {{ a.highlights.length }} foto</span>
                <span v-if="a.uploader"> · {{ a.uploader }}</span>
              </p>
              <p v-if="a.deskripsi" class="text-xs text-slate-body truncate mt-0.5">{{ a.deskripsi }}</p>
            </div>
          </div>

          <div class="flex items-center gap-1 shrink-0">
            <a
              v-if="safeHttpUrl(a.driveUrl)"
              :href="safeHttpUrl(a.driveUrl)"
              target="_blank"
              rel="noopener"
              class="w-8 h-8 rounded-full grid place-items-center text-slate-body hover:bg-white/80"
              title="Buka link Drive"
              aria-label="Buka link Drive"
            >
              <ExternalLink :size="14" />
            </a>
            <button
              type="button"
              class="w-8 h-8 rounded-full grid place-items-center text-cerulean-deep hover:bg-cerulean/10"
              title="Edit album"
              aria-label="Edit album"
              @click="startEdit(a)"
            >
              <Pencil :size="14" />
            </button>
            <button
              type="button"
              class="w-8 h-8 rounded-full grid place-items-center text-rose-600 hover:bg-rose-500/10"
              title="Hapus album"
              aria-label="Hapus album"
              @click="runModeration(() => store.adminDelete('albums', a.id), 'Album dihapus.')"
            >
              <Trash2 :size="15" />
            </button>
          </div>
        </article>
        <p v-if="!sortedApproved.length" class="text-sm text-slate-mist py-6 text-center">
          Belum ada album Memory Vault.
        </p>
      </div>
    </div>
  </section>
</template>

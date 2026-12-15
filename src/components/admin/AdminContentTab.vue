<script setup lang="ts">
import { ref, watch } from 'vue'
import { ArrowRight, FilePenLine, FolderOpen, Home, RotateCcw, Save } from 'lucide-vue-next'
import { useNevuaStore } from '../../stores/nevua'
import { DEFAULT_SITE_CONTENT, mergeSiteContent } from '../../data/defaultContent'
import { isValidHttpUrl } from '../../utils/url'
import type { SiteContent } from '../../types'

const emit = defineEmits<{
  (e: 'notice', msg: string): void
  (e: 'error', msg: string): void
  (e: 'openTab', tab: 'info' | 'galeri'): void
}>()

const store = useNevuaStore()
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x))

const form = ref<SiteContent>(clone(mergeSiteContent(store.siteContent)))
const activePage = ref<'yearbook' | 'awards' | 'wall' | 'studyHub' | 'lapak' | 'soundtrack'>('yearbook')
const saving = ref(false)

const pageOptions = [
  { id: 'yearbook', label: 'Anggota' },
  { id: 'awards', label: 'Awards' },
  { id: 'wall', label: 'Wall' },
  { id: 'studyHub', label: 'Arsip Belajar' },
  { id: 'lapak', label: 'Lapak' },
  { id: 'soundtrack', label: 'Soundtrack' },
] as const

watch(
  () => store.siteContent,
  (val) => {
    form.value = clone(mergeSiteContent(val))
  },
  { deep: true },
)

async function saveAll() {
  const sharedUrl = form.value.memoryVault.sharedDriveUrl.trim()
  if (sharedUrl && !isValidHttpUrl(sharedUrl)) {
    emit('error', 'Tautan Google Drive Utama Memory Vault harus berupa URL http:// atau https:// yang valid.')
    return
  }
  saving.value = true
  try {
    await store.saveSiteContent(form.value)
    emit('notice', 'Konten halaman berhasil disimpan.')
  } catch (err) {
    console.error('Gagal menyimpan konten', err)
    emit('error', 'Gagal menyimpan konten ke Firestore. Periksa koneksi atau aturan akses.')
  } finally {
    saving.value = false
  }
}

async function resetDefaults() {
  saving.value = true
  try {
    form.value = clone(DEFAULT_SITE_CONTENT)
    await store.resetSiteContent()
    emit('notice', 'Seluruh teks dikembalikan ke bawaan.')
  } catch (err) {
    console.error('Gagal mereset konten', err)
    emit('error', 'Gagal mereset konten ke Firestore.')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <section class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-3 apple-glass p-5">
      <div>
        <h2 class="font-bold text-base text-deep-slate flex items-center gap-2">
          <FilePenLine :size="16" class="text-cerulean-deep" /> Editor Konten Halaman
        </h2>
        <p class="text-xs text-slate-mist mt-0.5">
          Tulis dan perbarui teks Beranda, kolom Memory Vault, serta judul dan deskripsi tiap halaman.
        </p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <button type="button" class="btn btn-ghost !py-2 !px-3.5 text-xs" @click="emit('openTab', 'info')">
          Atur agenda hitung mundur <ArrowRight :size="13" />
        </button>
        <button type="button" class="btn btn-ghost !py-2 !px-3.5 text-xs" @click="emit('openTab', 'galeri')">
          Kelola album Memory Vault <ArrowRight :size="13" />
        </button>
      </div>
    </div>

    <form class="space-y-5" @submit.prevent="saveAll">
      <div class="grid gap-5 lg:grid-cols-2">
        <!-- Kolom Beranda & Papan Info -->
        <div class="apple-glass p-6 space-y-4">
          <h3 class="font-bold text-base text-deep-slate flex items-center gap-2">
            <Home :size="16" class="text-cerulean-deep" /> Beranda &amp; Papan Informasi
          </h3>

          <div class="space-y-2.5">
            <p class="text-xs font-semibold uppercase tracking-[0.06em] text-slate-mist">Hero Beranda</p>
            <label class="block">
              <span class="text-xs font-semibold text-slate-body">Label kecil</span>
              <input v-model="form.hero.eyebrow" class="mt-1 field" />
            </label>
            <label class="block">
              <span class="text-xs font-semibold text-slate-body">Judul utama</span>
              <input v-model="form.hero.title" required class="mt-1 field" />
            </label>
            <label class="block">
              <span class="text-xs font-semibold text-slate-body">Deskripsi beranda</span>
              <textarea v-model="form.hero.description" rows="2" class="mt-1 field resize-none" />
            </label>
          </div>

          <div class="pt-3 border-t border-black/6 space-y-2.5">
            <p class="text-xs font-semibold uppercase tracking-[0.06em] text-slate-mist">Papan Informasi</p>
            <div class="grid grid-cols-2 gap-2">
              <label class="block">
                <span class="text-xs font-semibold text-slate-body">Label</span>
                <input v-model="form.infoBoard.eyebrow" class="mt-1 field" />
              </label>
              <label class="block">
                <span class="text-xs font-semibold text-slate-body">Judul bagian</span>
                <input v-model="form.infoBoard.title" class="mt-1 field" />
              </label>
            </div>
            <label class="block">
              <span class="text-xs font-semibold text-slate-body">Catatan samping</span>
              <input v-model="form.infoBoard.note" class="mt-1 field" />
            </label>
          </div>
        </div>

        <!-- Kolom Memory Vault -->
        <div class="apple-glass p-6 space-y-3">
          <h3 class="font-bold text-base text-deep-slate flex items-center gap-2">
            <FolderOpen :size="16" class="text-cerulean-deep" /> Kolom Memory Vault
          </h3>
          <div class="grid grid-cols-2 gap-2">
            <label class="block">
              <span class="text-xs font-semibold text-slate-body">Label</span>
              <input v-model="form.memoryVault.eyebrow" class="mt-1 field" />
            </label>
            <label class="block">
              <span class="text-xs font-semibold text-slate-body">Judul halaman</span>
              <input v-model="form.memoryVault.title" required class="mt-1 field" />
            </label>
          </div>
          <label class="block">
            <span class="text-xs font-semibold text-slate-body">Deskripsi Memory Vault</span>
            <textarea v-model="form.memoryVault.description" rows="2" class="mt-1 field resize-none" />
          </label>
          <label class="block">
            <span class="text-xs font-semibold text-slate-body">Tulisan / catatan admin di kolom Memory Vault</span>
            <textarea
              v-model="form.memoryVault.adminNote"
              rows="3"
              placeholder="Contoh: Silakan kirim link folder Google Drive dokumentasi kegiatan agar teman seangkatan bisa mengaksesnya."
              class="mt-1 field resize-y"
            />
          </label>
          <div class="grid sm:grid-cols-2 gap-2">
            <label class="block">
              <span class="text-xs font-semibold text-slate-body">Link Drive Utama (opsional)</span>
              <input
                v-model="form.memoryVault.sharedDriveUrl"
                type="url"
                placeholder="https://drive.google.com/..."
                class="mt-1 field"
              />
            </label>
            <label class="block">
              <span class="text-xs font-semibold text-slate-body">Teks tombol Drive Utama</span>
              <input
                v-model="form.memoryVault.sharedDriveLabel"
                placeholder="Buka Folder Google Drive Utama"
                class="mt-1 field"
              />
            </label>
          </div>
        </div>
      </div>

      <!-- Header Halaman Lain & Footer -->
      <div class="apple-glass p-6 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="font-bold text-base text-deep-slate">Teks Halaman Lain &amp; Footer</h3>
            <p class="text-xs text-slate-mist">Pilih halaman untuk mengubah label, judul, dan pengantarnya.</p>
          </div>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="p in pageOptions"
              :key="p.id"
              type="button"
              class="chip"
              :aria-pressed="activePage === p.id"
              @click="activePage = p.id"
            >
              {{ p.label }}
            </button>
          </div>
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <label class="block">
            <span class="text-xs font-semibold text-slate-body">Label kecil</span>
            <input v-model="form[activePage].eyebrow" class="mt-1 field" />
          </label>
          <label class="block">
            <span class="text-xs font-semibold text-slate-body">Judul halaman</span>
            <input v-model="form[activePage].title" class="mt-1 field" />
          </label>
          <label class="block sm:col-span-2">
            <span class="text-xs font-semibold text-slate-body">Deskripsi halaman</span>
            <textarea v-model="form[activePage].description" rows="2" class="mt-1 field resize-none" />
          </label>
        </div>

        <div class="pt-3 border-t border-black/6 grid gap-3 sm:grid-cols-2">
          <label class="block">
            <span class="text-xs font-semibold text-slate-body">Tagline Footer</span>
            <input v-model="form.footer.tagline" class="mt-1 field" />
          </label>
          <label class="block">
            <span class="text-xs font-semibold text-slate-body">Hak cipta Footer</span>
            <input v-model="form.footer.copyright" class="mt-1 field" />
          </label>
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-end gap-2.5">
        <button
          type="button"
          :disabled="saving"
          class="btn btn-ghost disabled:opacity-60"
          @click="resetDefaults"
        >
          <RotateCcw :size="14" /> Reset bawaan
        </button>
        <button type="submit" :disabled="saving" class="btn btn-primary disabled:opacity-60">
          <Save :size="15" /> Simpan semua konten
        </button>
      </div>
    </form>
  </section>
</template>

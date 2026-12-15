<script setup lang="ts">
import { onMounted, onUnmounted, reactive, ref } from 'vue'
import { Loader2, Save, X } from 'lucide-vue-next'
import { useNevuaStore } from '../stores/nevua'
import type { Member } from '../types'

const props = defineProps<{ member: Member | null }>()
const emit = defineEmits<{ (e: 'close'): void; (e: 'saved', pending: boolean): void }>()
const store = useNevuaStore()
const saving = ref(false)
const error = ref('')

const form = reactive({
  nama: props.member?.nama || store.user?.name || '',
  panggilan: props.member?.panggilan || '',
  asalDaerah: props.member?.asalDaerah || '',
  asrama: props.member?.asrama || '',
  kelas: props.member?.kelas || '',
  ig: props.member?.ig || '',
  tiktok: props.member?.tiktok || '',
  quote: props.member?.quote || '',
  funFact: props.member?.funFact || '',
  photoUrl: props.member?.photoUrl || '',
})

async function save() {
  if (!form.nama.trim()) return
  error.value = ''
  saving.value = true
  try {
    await store.upsertMemberProfile({ ...form, id: props.member?.id })
    const isPending = !props.member && !store.demoMode && !store.isAdmin
    emit('saved', isPending)
    emit('close')
  } catch (e) {
    console.error('Gagal menyimpan profil', e)
    error.value = 'Gagal menyimpan profil ke database. Coba periksa izin akun atau koneksi.'
  } finally {
    saving.value = false
  }
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('close')
}
onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="apple-sheet w-full max-w-lg p-6 relative max-h-[90vh] overflow-y-auto pop-in">
    <div class="flex items-center justify-between mb-5">
      <h2 class="font-bold text-lg tracking-[-0.02em] text-deep-slate">
        {{ member ? 'Edit profil yearbook' : 'Tambah profil yearbook' }}
      </h2>
      <button
        type="button"
        class="w-8 h-8 rounded-full grid place-items-center text-slate-mist hover:bg-black/5 hover:text-deep-slate"
        aria-label="Tutup"
        @click="emit('close')"
      >
        <X :size="17" />
      </button>
    </div>

    <div
      v-if="error"
      class="mb-4 p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium"
    >
      {{ error }}
    </div>

    <form class="grid gap-3 sm:grid-cols-2" @submit.prevent="save">
      <label class="block sm:col-span-2">
        <span class="text-xs font-semibold text-slate-body">Nama lengkap</span>
        <input v-model="form.nama" required class="mt-1 field" />
      </label>
      <label class="block">
        <span class="text-xs font-semibold text-slate-body">Panggilan</span>
        <input v-model="form.panggilan" class="mt-1 field" />
      </label>
      <label class="block">
        <span class="text-xs font-semibold text-slate-body">Asal daerah</span>
        <input v-model="form.asalDaerah" class="mt-1 field" />
      </label>
      <label class="block">
        <span class="text-xs font-semibold text-slate-body">Asrama</span>
        <select v-model="form.asrama" class="mt-1 field">
          <option value="">Pilih asrama</option>
          <option>Al-Faruq</option>
          <option>Aisyah</option>
        </select>
      </label>
      <label class="block">
        <span class="text-xs font-semibold text-slate-body">Kelas</span>
        <input v-model="form.kelas" placeholder="Contoh: XI IPA 1" class="mt-1 field" />
      </label>
      <label class="block">
        <span class="text-xs font-semibold text-slate-body">Instagram</span>
        <input v-model="form.ig" placeholder="Username tanpa @" class="mt-1 field" />
      </label>
      <label class="block">
        <span class="text-xs font-semibold text-slate-body">TikTok</span>
        <input v-model="form.tiktok" placeholder="Username tanpa @" class="mt-1 field" />
      </label>
      <label class="block sm:col-span-2">
        <span class="text-xs font-semibold text-slate-body">Kutipan singkat</span>
        <input v-model="form.quote" class="mt-1 field" />
      </label>
      <label class="block sm:col-span-2">
        <span class="text-xs font-semibold text-slate-body">Fakta singkat</span>
        <textarea v-model="form.funFact" rows="2" class="mt-1 field resize-none" />
      </label>
      <label class="block sm:col-span-2">
        <span class="text-xs font-semibold text-slate-body">URL foto (opsional)</span>
        <input v-model="form.photoUrl" type="url" placeholder="https://..." class="mt-1 field" />
      </label>

      <div class="sm:col-span-2 pt-2 flex justify-end gap-2">
        <button type="button" class="btn btn-ghost" @click="emit('close')">Batal</button>
        <button type="submit" :disabled="saving" class="btn btn-primary disabled:opacity-60">
          <Loader2 v-if="saving" :size="15" class="animate-spin" />
          <Save v-else :size="15" />
          Simpan profil
        </button>
      </div>
    </form>
  </div>
</template>

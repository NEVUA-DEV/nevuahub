<script setup lang="ts">
import { computed, ref } from 'vue'
import { CalendarClock, Pencil, Plus, Save, Star, Trash2, X } from 'lucide-vue-next'
import { useNevuaStore } from '../../stores/nevua'
import { formatAgendaDateTime, toLocalDatetimeInput } from '../../utils/url'
import type { CountdownAgenda } from '../../types'

const emit = defineEmits<{
  (e: 'notice', msg: string): void
  (e: 'error', msg: string): void
}>()

const store = useNevuaStore()
const editingId = ref<string | null>(null)
const saving = ref(false)

const form = ref({
  label: 'Hitung mundur',
  title: '',
  note: '',
  targetLocal: '',
  isPrimary: true,
})

const agendas = computed(() => store.sortedCountdownAgendas)

function resetForm() {
  editingId.value = null
  form.value = {
    label: 'Hitung mundur',
    title: '',
    note: '',
    targetLocal: '',
    isPrimary: agendas.value.length === 0,
  }
}

function startEdit(ag: CountdownAgenda) {
  editingId.value = ag.id
  form.value = {
    label: ag.label || 'Hitung mundur',
    title: ag.title,
    note: ag.note || '',
    targetLocal: toLocalDatetimeInput(ag.target),
    isPrimary: Boolean(ag.isPrimary),
  }
}

function remainingLabel(target: string): string {
  const diff = new Date(target).getTime() - Date.now()
  if (Number.isNaN(diff) || diff <= 0) return 'Sudah lewat'
  const days = Math.floor(diff / 86400000)
  return days <= 0 ? 'Hari ini' : `H-${days}`
}

async function saveAgenda() {
  if (!form.value.title.trim()) {
    emit('error', 'Isi nama agenda yang akan dihitung mundur.')
    return
  }
  if (!form.value.targetLocal) {
    emit('error', 'Pilih tanggal dan jam target agenda.')
    return
  }
  const parsed = new Date(form.value.targetLocal)
  if (Number.isNaN(parsed.getTime())) {
    emit('error', 'Format tanggal atau jam target tidak valid.')
    return
  }

  const nextList = agendas.value.map((a) => ({ ...a }))
  const entry: CountdownAgenda = {
    id: editingId.value || `cd-${Date.now()}`,
    label: form.value.label.trim() || 'Hitung mundur',
    title: form.value.title.trim(),
    note: form.value.note.trim(),
    target: parsed.toISOString(),
    isPrimary: form.value.isPrimary,
  }

  if (entry.isPrimary) {
    nextList.forEach((a) => {
      a.isPrimary = false
    })
  }

  if (editingId.value) {
    const idx = nextList.findIndex((a) => a.id === editingId.value)
    if (idx >= 0) nextList[idx] = entry
    else nextList.push(entry)
  } else {
    nextList.push(entry)
  }

  saving.value = true
  try {
    await store.saveCountdownAgendas(nextList)
    emit('notice', editingId.value ? 'Agenda hitung mundur diperbarui.' : 'Agenda hitung mundur ditambahkan.')
    resetForm()
  } catch (err) {
    console.error('Gagal menyimpan agenda hitung mundur', err)
    emit('error', 'Gagal menyimpan agenda hitung mundur ke Firestore.')
  } finally {
    saving.value = false
  }
}

async function setPrimary(id: string) {
  const nextList = agendas.value.map((a) => ({ ...a, isPrimary: a.id === id }))
  saving.value = true
  try {
    await store.saveCountdownAgendas(nextList)
    emit('notice', 'Agenda utama hitung mundur diperbarui.')
  } catch (err) {
    console.error('Gagal mengubah agenda utama', err)
    emit('error', 'Gagal memperbarui agenda utama.')
  } finally {
    saving.value = false
  }
}

async function removeAgenda(id: string) {
  const nextList = agendas.value.filter((a) => a.id !== id)
  saving.value = true
  try {
    await store.saveCountdownAgendas(nextList)
    if (editingId.value === id) resetForm()
    emit('notice', 'Agenda hitung mundur dihapus.')
  } catch (err) {
    console.error('Gagal menghapus agenda', err)
    emit('error', 'Gagal menghapus agenda hitung mundur.')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="apple-glass p-6 space-y-5">
    <div class="flex items-center justify-between gap-2">
      <h2 class="font-bold text-base text-deep-slate flex items-center gap-2">
        <CalendarClock :size="16" class="text-cerulean-deep" />
        {{ editingId ? 'Edit agenda hitung mundur' : 'Pengaturan timer & agenda hitung mundur' }}
      </h2>
      <button
        v-if="editingId"
        type="button"
        class="btn btn-ghost !py-1 !px-3 text-xs"
        @click="resetForm"
      >
        <X :size="13" /> Batal edit
      </button>
    </div>

    <form class="space-y-2.5" @submit.prevent="saveAgenda">
      <div class="grid sm:grid-cols-2 gap-2">
        <label class="block">
          <span class="text-xs font-semibold text-slate-body">Label kecil</span>
          <input v-model="form.label" placeholder="Contoh: Hitung mundur" class="mt-1 field" />
        </label>
        <label class="block">
          <span class="text-xs font-semibold text-slate-body">Nama agenda</span>
          <input v-model="form.title" required placeholder="Contoh: Haflah dan Wisuda" class="mt-1 field" />
        </label>
      </div>

      <div class="grid sm:grid-cols-2 gap-2">
        <label class="block">
          <span class="text-xs font-semibold text-slate-body">Tanggal &amp; jam target</span>
          <input v-model="form.targetLocal" required type="datetime-local" class="mt-1 field" />
        </label>
        <label class="block">
          <span class="text-xs font-semibold text-slate-body">Catatan singkat (opsional)</span>
          <input v-model="form.note" placeholder="Contoh: Aula Ma'had · 08.00 WIB" class="mt-1 field" />
        </label>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
        <label class="flex items-center gap-2 text-xs font-medium text-slate-body cursor-pointer select-none">
          <input v-model="form.isPrimary" type="checkbox" class="w-4 h-4 accent-[#0071e3]" />
          Jadikan agenda utama di Beranda
        </label>
        <button type="submit" :disabled="saving" class="btn btn-primary disabled:opacity-60">
          <Save v-if="editingId" :size="14" />
          <Plus v-else :size="15" />
          {{ editingId ? 'Simpan agenda' : 'Tambah agenda' }}
        </button>
      </div>
    </form>

    <div class="pt-3 border-t border-black/6 space-y-2">
      <p class="text-xs font-semibold text-slate-mist">Daftar agenda hitung mundur ({{ agendas.length }})</p>
      <div
        v-for="ag in agendas"
        :key="ag.id"
        class="apple-tile px-3.5 py-3 flex flex-wrap items-center justify-between gap-2"
      >
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="text-sm font-bold text-deep-slate">{{ ag.title }}</span>
            <span
              v-if="ag.isPrimary"
              class="px-2 py-0.5 rounded-full bg-cerulean/12 text-cerulean-deep text-[10px] font-bold"
            >
              Utama
            </span>
            <span class="px-2 py-0.5 rounded-full bg-black/5 text-slate-mist text-[10px] font-semibold tabular-nums">
              {{ remainingLabel(ag.target) }}
            </span>
          </div>
          <p class="text-xs text-slate-mist mt-0.5">
            {{ ag.label }} · {{ formatAgendaDateTime(ag.target) }}
            <span v-if="ag.note"> · {{ ag.note }}</span>
          </p>
        </div>

        <div class="flex items-center gap-1 shrink-0">
          <button
            v-if="!ag.isPrimary"
            type="button"
            class="w-8 h-8 rounded-full grid place-items-center text-amber-600 hover:bg-amber-500/10"
            title="Jadikan agenda utama"
            aria-label="Jadikan agenda utama"
            @click="setPrimary(ag.id)"
          >
            <Star :size="14" />
          </button>
          <button
            type="button"
            class="w-8 h-8 rounded-full grid place-items-center text-cerulean-deep hover:bg-cerulean/10"
            title="Edit agenda"
            aria-label="Edit agenda"
            @click="startEdit(ag)"
          >
            <Pencil :size="14" />
          </button>
          <button
            type="button"
            class="w-8 h-8 rounded-full grid place-items-center text-rose-600 hover:bg-rose-500/10"
            title="Hapus agenda"
            aria-label="Hapus agenda"
            @click="removeAgenda(ag.id)"
          >
            <Trash2 :size="14" />
          </button>
        </div>
      </div>
      <p v-if="!agendas.length" class="text-xs text-slate-mist">
        Belum ada agenda hitung mundur. Tambahkan agenda di atas untuk ditampilkan di Beranda.
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { BookOpenCheck, ExternalLink, FolderUp, Search } from 'lucide-vue-next'
import { useNevuaStore } from '../stores/nevua'

const store = useNevuaStore()
const search = ref('')
const filterMapel = ref('')
const filterJenjang = ref('')
const showForm = ref(false)
const form = ref({ judul: '', mapel: '', jenjang: 'X', driveUrl: '' })
const sent = ref(false)

const filtered = computed(() =>
  store.approvedNotes.filter((n) => {
    const q = search.value.trim().toLowerCase()
    return (
      (!q || n.judul.toLowerCase().includes(q) || n.uploader.toLowerCase().includes(q)) &&
      (!filterMapel.value || n.mapel === filterMapel.value) &&
      (!filterJenjang.value || n.jenjang === filterJenjang.value)
    )
  }),
)

async function submit() {
  if (!form.value.judul.trim() || !form.value.driveUrl.trim()) return
  await store.submitStudyNote({ ...form.value })
  form.value = { judul: '', mapel: '', jenjang: 'X', driveUrl: '' }
  showForm.value = false
  sent.value = true
  window.setTimeout(() => (sent.value = false), 3500)
}
</script>

<template>
  <div class="pt-26 pb-8 max-w-5xl mx-auto px-4">
    <header class="flex flex-wrap items-end justify-between gap-4 mb-7">
      <div class="max-w-xl">
        <p class="text-xs font-semibold uppercase tracking-[0.08em] text-cerulean-deep">
          {{ store.siteContent.studyHub.eyebrow }}
        </p>
        <h1 class="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-deep-slate mt-1">
          {{ store.siteContent.studyHub.title }}
        </h1>
        <p class="text-sm sm:text-base text-slate-body mt-1.5">
          {{ store.siteContent.studyHub.description }}
        </p>
      </div>
      <button v-if="store.isMember" type="button" class="btn btn-primary" @click="showForm = !showForm">
        <FolderUp :size="15" /> {{ showForm ? 'Tutup formulir' : 'Tambah materi' }}
      </button>
    </header>

    <div class="apple-glass p-4 sm:p-5 mb-6">
      <div class="relative" :class="{ 'mb-4': store.uniqueMapel.length || store.uniqueJenjang.length }">
        <Search :size="15" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-mist" />
        <input
          v-model="search"
          type="text"
          placeholder="Cari judul materi atau nama pengunggah"
          class="field !rounded-full pl-10"
        />
      </div>

      <div v-if="store.uniqueMapel.length" class="flex items-start gap-2 flex-wrap">
        <span class="text-xs font-semibold text-slate-mist w-16 pt-1.5 shrink-0">Mapel</span>
        <button
          v-for="m in store.uniqueMapel"
          :key="m"
          type="button"
          class="chip"
          :aria-pressed="filterMapel === m"
          @click="filterMapel = filterMapel === m ? '' : m"
        >
          {{ m }}
        </button>
      </div>

      <div v-if="store.uniqueJenjang.length" class="flex items-start gap-2 flex-wrap mt-2.5">
        <span class="text-xs font-semibold text-slate-mist w-16 pt-1.5 shrink-0">Jenjang</span>
        <button
          v-for="j in store.uniqueJenjang"
          :key="j"
          type="button"
          class="chip"
          :aria-pressed="filterJenjang === j"
          @click="filterJenjang = filterJenjang === j ? '' : j"
        >
          Kelas {{ j }}
        </button>
      </div>
    </div>

    <p
      v-if="sent"
      class="max-w-2xl mb-6 px-4 py-3 rounded-2xl bg-emerald-50/90 border border-emerald-200 text-emerald-800 text-sm"
    >
      Materi langsung tampil. Admin dapat menghapus materi yang tidak sesuai.
    </p>

    <Transition name="fade">
      <form v-if="showForm" class="apple-glass p-6 max-w-2xl mb-7 grid gap-3 sm:grid-cols-2" @submit.prevent="submit">
        <label class="block sm:col-span-2">
          <span class="text-xs font-semibold text-slate-body">Judul materi</span>
          <input v-model="form.judul" required class="mt-1 field" />
        </label>
        <label class="block">
          <span class="text-xs font-semibold text-slate-body">Mata pelajaran</span>
          <input v-model="form.mapel" required placeholder="Contoh: Fiqih" class="mt-1 field" />
        </label>
        <label class="block">
          <span class="text-xs font-semibold text-slate-body">Jenjang</span>
          <select v-model="form.jenjang" class="mt-1 field">
            <option v-for="j in ['X', 'XI', 'XII']" :key="j">{{ j }}</option>
          </select>
        </label>
        <label class="block sm:col-span-2">
          <span class="text-xs font-semibold text-slate-body">Tautan Google Drive</span>
          <input v-model="form.driveUrl" required type="url" placeholder="https://drive.google.com/..." class="mt-1 field" />
        </label>
        <div class="sm:col-span-2 flex justify-end gap-2 pt-1">
          <button type="button" class="btn btn-ghost" @click="showForm = false">Batal</button>
          <button type="submit" class="btn btn-primary">Kirim materi</button>
        </div>
      </form>
    </Transition>

    <TransitionGroup name="filter" tag="div" class="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <article v-for="n in filtered" :key="n.id" class="apple-glass p-5 updraft flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between gap-2 mb-3">
            <span class="inline-grid place-items-center w-9 h-9 rounded-2xl bg-white/85 border border-white text-cerulean-deep shadow-xs">
              <BookOpenCheck :size="17" />
            </span>
            <div class="flex gap-1.5 text-[11px]">
              <span class="px-2.5 py-0.5 rounded-full bg-cerulean/10 text-horizon-blue font-semibold">
                {{ n.mapel }}
              </span>
              <span class="px-2.5 py-0.5 rounded-full bg-black/5 text-slate-body font-medium">
                Kelas {{ n.jenjang }}
              </span>
            </div>
          </div>
          <h2 class="font-bold text-[15.5px] tracking-[-0.015em] text-deep-slate leading-snug">
            {{ n.judul }}
          </h2>
          <p class="text-xs text-slate-mist mt-1.5">Diunggah oleh {{ n.uploader }}</p>
        </div>

        <div class="mt-5 pt-3.5 border-t border-black/6">
          <a :href="n.driveUrl" target="_blank" rel="noopener" class="btn btn-ghost !py-2 !px-4 text-xs">
            <ExternalLink :size="13" /> Buka di Google Drive
          </a>
        </div>
      </article>
    </TransitionGroup>

    <p v-if="!filtered.length" class="text-center text-sm text-slate-mist py-16">
      {{ store.approvedNotes.length ? 'Belum ada materi yang sesuai dengan pencarian ini.' : 'Belum ada materi belajar yang dibagikan.' }}
    </p>
  </div>
</template>

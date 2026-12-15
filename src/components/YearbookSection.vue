<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { Instagram, Music2, Pencil, Plus, RotateCcw, Search } from 'lucide-vue-next'
import { useNevuaStore } from '../stores/nevua'
import type { Member } from '../types'
import MemberForm from './MemberForm.vue'

const store = useNevuaStore()

const search = ref('')
const filters = reactive({ asal: '', asrama: '', kelas: '' })
const editing = ref<Member | 'new' | null>(null)
const savedNotice = ref('')

function onSaved(isPending: boolean) {
  savedNotice.value = isPending
    ? 'Profil terkirim dan menunggu persetujuan admin.'
    : 'Profil berhasil disimpan.'
  window.setTimeout(() => (savedNotice.value = ''), 4000)
}

const groups = computed(() => [
  { key: 'asal' as const, label: 'Kota', items: store.uniqueAsal },
  { key: 'asrama' as const, label: 'Asrama', items: store.uniqueAsrama },
  { key: 'kelas' as const, label: 'Kelas', items: store.uniqueKelas },
])

const hasActiveFilter = computed(
  () => Boolean(search.value.trim() || filters.asal || filters.asrama || filters.kelas),
)

const filtered = computed(() =>
  store.approvedMembers.filter((m) => {
    const q = search.value.trim().toLowerCase()
    const matchQ =
      !q ||
      m.nama.toLowerCase().includes(q) ||
      m.panggilan.toLowerCase().includes(q) ||
      m.asalDaerah.toLowerCase().includes(q)
    return (
      matchQ &&
      (!filters.asal || m.asalDaerah === filters.asal) &&
      (!filters.asrama || m.asrama === filters.asrama) &&
      (!filters.kelas || m.kelas === filters.kelas)
    )
  }),
)

function resetFilters() {
  search.value = ''
  filters.asal = ''
  filters.asrama = ''
  filters.kelas = ''
}

function myProfile(): Member | undefined {
  return store.approvedMembers.find((m) => m.ownerUid === store.user?.uid)
}

function openEdit() {
  const mine = myProfile()
  editing.value = mine ? { ...mine } : 'new'
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase()
}
</script>

<template>
  <div class="pt-26 pb-8 max-w-5xl mx-auto px-4">
    <header class="flex flex-wrap items-end justify-between gap-4 mb-7">
      <div class="max-w-xl">
        <p class="text-xs font-semibold uppercase tracking-[0.08em] text-cerulean-deep">
          {{ store.siteContent.yearbook.eyebrow }}
        </p>
        <h1 class="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-deep-slate mt-1">
          {{ store.siteContent.yearbook.title }}
        </h1>
        <p class="text-sm sm:text-base text-slate-body mt-1.5">
          {{ store.siteContent.yearbook.description }}
        </p>
      </div>
      <button v-if="store.isMember" type="button" class="btn btn-primary" @click="openEdit">
        <Pencil v-if="myProfile()" :size="14" />
        <Plus v-else :size="15" />
        {{ myProfile() ? 'Edit profil saya' : 'Tambah profil saya' }}
      </button>
    </header>

    <!-- Toolbar filter kaca -->
    <div class="apple-glass p-4 sm:p-5 mb-6">
      <div
        class="flex flex-wrap items-center gap-2.5"
        :class="{ 'mb-4': groups.some((g) => g.items.length) }"
      >
        <div class="relative flex-1 min-w-[220px]">
          <Search :size="15" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-mist" />
          <input
            v-model="search"
            type="text"
            placeholder="Cari nama, panggilan, atau kota asal"
            class="field !rounded-full pl-10"
          />
        </div>
        <button
          v-if="hasActiveFilter"
          type="button"
          class="btn btn-ghost !py-2 !px-3.5 text-xs"
          @click="resetFilters"
        >
          <RotateCcw :size="13" /> Reset
        </button>
      </div>

      <div v-if="groups.some((g) => g.items.length)" class="space-y-2.5">
        <template v-for="g in groups" :key="g.key">
          <div v-if="g.items.length" class="flex items-start gap-2 flex-wrap">
            <span class="text-xs font-semibold text-slate-mist w-16 pt-1.5 shrink-0">{{ g.label }}</span>
            <button
              v-for="item in g.items"
              :key="item"
              type="button"
              class="chip"
              :aria-pressed="filters[g.key] === item"
              @click="filters[g.key] = filters[g.key] === item ? '' : item"
            >
              {{ item }}
            </button>
          </div>
        </template>
      </div>
    </div>

    <p
      v-if="savedNotice"
      class="mb-4 px-4 py-2.5 rounded-2xl bg-emerald-50/90 border border-emerald-200 text-emerald-800 text-sm"
    >
      {{ savedNotice }}
    </p>

    <p class="text-xs text-slate-mist mb-4 tabular-nums">
      Menampilkan {{ filtered.length }} dari {{ store.approvedMembers.length }} anggota
    </p>

    <TransitionGroup name="filter" tag="div" class="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <article v-for="m in filtered" :key="m.id" class="apple-glass p-5 updraft flex flex-col justify-between">
        <div>
          <div class="flex items-center gap-3.5 mb-3.5">
            <img
              v-if="m.photoUrl"
              :src="m.photoUrl"
              :alt="m.nama"
              class="w-13 h-13 rounded-full object-cover border-2 border-white shadow-xs shrink-0"
            />
            <span
              v-else
              class="w-13 h-13 rounded-full bg-white/85 border border-white text-cerulean-deep grid place-items-center text-sm font-bold shadow-xs shrink-0"
            >
              {{ initials(m.nama) }}
            </span>
            <div class="min-w-0">
              <h2 class="font-bold text-[15.5px] tracking-[-0.015em] text-deep-slate leading-snug truncate">
                {{ m.nama }}
              </h2>
              <p class="text-xs font-semibold text-cerulean-deep mt-0.5">{{ m.panggilan }}</p>
            </div>
          </div>

          <div class="flex flex-wrap gap-1.5 mb-3 text-[11.5px]">
            <span class="px-2.5 py-0.5 rounded-full bg-cerulean/10 text-horizon-blue font-medium">
              {{ m.asalDaerah }}
            </span>
            <span class="px-2.5 py-0.5 rounded-full bg-black/5 text-slate-body font-medium">
              {{ m.asrama }}
            </span>
            <span class="px-2.5 py-0.5 rounded-full bg-black/5 text-slate-body font-medium">
              {{ m.kelas }}
            </span>
          </div>

          <p class="text-[13.5px] text-deep-slate leading-relaxed mb-2.5">“{{ m.quote }}”</p>
          <p class="text-xs text-slate-mist leading-relaxed mb-4">
            <span class="font-semibold text-slate-body">Fakta singkat:</span> {{ m.funFact }}
          </p>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-black/6">
          <div class="flex flex-wrap gap-2.5">
            <a
              v-if="m.ig"
              :href="`https://instagram.com/${m.ig}`"
              target="_blank"
              rel="noopener"
              class="inline-flex items-center gap-1 text-xs font-medium text-slate-body hover:text-cerulean-deep transition-colors"
            >
              <Instagram :size="13" /> {{ m.ig }}
            </a>
            <a
              v-if="m.tiktok"
              :href="`https://tiktok.com/@${m.tiktok}`"
              target="_blank"
              rel="noopener"
              class="inline-flex items-center gap-1 text-xs font-medium text-slate-body hover:text-cerulean-deep transition-colors"
            >
              <Music2 :size="13" /> {{ m.tiktok }}
            </a>
          </div>
        </div>
      </article>
    </TransitionGroup>

    <p v-if="!filtered.length" class="text-center text-sm text-slate-mist py-16">
      {{ store.approvedMembers.length ? 'Tidak ada anggota yang cocok dengan filter tersebut.' : 'Belum ada anggota yang terdaftar.' }}
    </p>

    <Teleport to="body">
      <div
        v-if="editing"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/25 backdrop-blur-md"
        @click.self="editing = null"
      >
        <MemberForm :member="editing === 'new' ? null : editing" @saved="onSaved" @close="editing = null" />
      </div>
    </Teleport>
  </div>
</template>

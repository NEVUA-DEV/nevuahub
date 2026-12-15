<script setup lang="ts">
import { computed, ref } from 'vue'
import { MessageCircle, Plus, ShoppingBag, Store } from 'lucide-vue-next'
import { useNevuaStore } from '../stores/nevua'
import type { LapakItem } from '../types'

const store = useNevuaStore()
const tab = ref<'merch' | 'usaha'>('merch')
const showForm = ref(false)
const sent = ref(false)
const form = ref({
  kategori: 'usaha' as const,
  nama: '',
  deskripsi: '',
  harga: 0,
  stok: 'Tersedia',
  wa: '',
  photoUrl: '',
})

const list = computed(() => store.approvedLapak.filter((l) => l.kategori === tab.value))

const rupiah = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)

function waLink(item: LapakItem) {
  const text = encodeURIComponent(
    `Halo ${item.penjual}, saya dari Angkatan 13 NEVUA mau pesan "${item.nama}" (${rupiah(item.harga)}). Apakah masih tersedia?`,
  )
  return `https://wa.me/${item.wa}?text=${text}`
}

async function submit() {
  if (!form.value.nama.trim() || !form.value.harga) return
  await store.submitLapakItem({ ...form.value, kategori: tab.value })
  form.value = { kategori: 'usaha', nama: '', deskripsi: '', harga: 0, stok: 'Tersedia', wa: '', photoUrl: '' }
  showForm.value = false
  sent.value = true
  window.setTimeout(() => (sent.value = false), 3500)
}

const stockStyle = (stok: string) =>
  stok.toLowerCase().includes('terbatas')
    ? 'bg-amber-500/14 text-amber-900'
    : 'bg-emerald-500/12 text-emerald-800'
</script>

<template>
  <div class="pt-26 pb-8 max-w-5xl mx-auto px-4">
    <header class="flex flex-wrap items-end justify-between gap-4 mb-7">
      <div class="max-w-xl">
        <p class="text-xs font-semibold uppercase tracking-[0.08em] text-cerulean-deep">
          {{ store.siteContent.lapak.eyebrow }}
        </p>
        <h1 class="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-deep-slate mt-1">
          {{ store.siteContent.lapak.title }}
        </h1>
        <p class="text-sm sm:text-base text-slate-body mt-1.5">
          {{ store.siteContent.lapak.description }}
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2.5">
        <div class="apple-segment" role="tablist">
          <button
            type="button"
            role="tab"
            class="apple-segment-btn"
            :aria-selected="tab === 'merch'"
            @click="tab = 'merch'"
          >
            <ShoppingBag :size="14" /> Official Merch
          </button>
          <button
            type="button"
            role="tab"
            class="apple-segment-btn"
            :aria-selected="tab === 'usaha'"
            @click="tab = 'usaha'"
          >
            <Store :size="14" /> Usaha dan Jasa
          </button>
        </div>

        <button v-if="store.isMember" type="button" class="btn btn-primary" @click="showForm = !showForm">
          <Plus :size="15" /> {{ showForm ? 'Tutup' : 'Pasang di lapak' }}
        </button>
      </div>
    </header>

    <p
      v-if="sent"
      class="max-w-2xl mb-6 px-4 py-3 rounded-2xl bg-emerald-50/90 border border-emerald-200 text-emerald-800 text-sm"
    >
      Item langsung tampil di lapak. Admin dapat menghapus penawaran yang tidak sesuai.
    </p>

    <Transition name="fade">
      <form v-if="showForm" class="apple-glass p-6 max-w-2xl mb-7 grid gap-3 sm:grid-cols-2" @submit.prevent="submit">
        <label class="block sm:col-span-2">
          <span class="text-xs font-semibold text-slate-body">Nama barang atau jasa</span>
          <input v-model="form.nama" required class="mt-1 field" />
        </label>
        <label class="block sm:col-span-2">
          <span class="text-xs font-semibold text-slate-body">Deskripsi singkat</span>
          <textarea v-model="form.deskripsi" rows="2" class="mt-1 field resize-none" />
        </label>
        <label class="block">
          <span class="text-xs font-semibold text-slate-body">Harga (Rp)</span>
          <input v-model.number="form.harga" required type="number" min="0" class="mt-1 field" />
        </label>
        <label class="block">
          <span class="text-xs font-semibold text-slate-body">Nomor WhatsApp</span>
          <input v-model="form.wa" required type="tel" placeholder="62812xxxxxxx" class="mt-1 field" />
        </label>
        <label class="block sm:col-span-2">
          <span class="text-xs font-semibold text-slate-body">URL foto (opsional)</span>
          <input v-model="form.photoUrl" type="url" placeholder="https://..." class="mt-1 field" />
        </label>
        <div class="sm:col-span-2 flex justify-end gap-2 pt-1">
          <button type="button" class="btn btn-ghost" @click="showForm = false">Batal</button>
          <button type="submit" class="btn btn-primary">Kirim item</button>
        </div>
      </form>
    </Transition>

    <TransitionGroup name="filter" tag="div" class="relative grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <article v-for="item in list" :key="item.id" class="apple-glass p-3 updraft group flex flex-col">
        <div class="zoom-frame aspect-[16/10] rounded-[18px] bg-white/40">
          <img
            v-if="item.photoUrl"
            :src="item.photoUrl"
            :alt="item.nama"
            class="w-full h-full object-cover"
          />
          <div v-else class="w-full h-full grid place-items-center text-slate-mist text-xs">
            Belum ada foto
          </div>
        </div>

        <div class="p-3 pt-4 flex-1 flex flex-col justify-between">
          <div>
            <div class="flex items-start justify-between gap-2">
              <h2 class="font-bold text-[15.5px] tracking-[-0.015em] text-deep-slate leading-snug">
                {{ item.nama }}
              </h2>
              <span
                class="shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
                :class="stockStyle(item.stok)"
              >
                {{ item.stok }}
              </span>
            </div>
            <p class="text-[13.5px] text-slate-body mt-1.5 leading-relaxed">{{ item.deskripsi }}</p>
          </div>

          <div class="mt-4 pt-3.5 border-t border-black/6">
            <div class="flex items-baseline justify-between gap-2 mb-3">
              <span class="text-base font-bold text-deep-slate tabular-nums">{{ rupiah(item.harga) }}</span>
              <span class="text-xs text-slate-mist truncate">{{ item.penjual }}</span>
            </div>
            <a
              :href="waLink(item)"
              target="_blank"
              rel="noopener"
              class="btn w-full bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <MessageCircle :size="15" /> Pesan lewat WhatsApp
            </a>
          </div>
        </div>
      </article>
    </TransitionGroup>

    <p v-if="!list.length" class="text-center text-sm text-slate-mist py-16">
      Belum ada barang atau jasa pada kategori ini.
    </p>
  </div>
</template>

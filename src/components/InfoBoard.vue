<script setup lang="ts">
import { computed } from 'vue'
import { Pin } from 'lucide-vue-next'
import { useNevuaStore } from '../stores/nevua'
import type { Announcement } from '../types'

const store = useNevuaStore()

const sorted = computed<Announcement[]>(() =>
  [...store.announcements].sort((a, b) => Number(b.pinned) - Number(a.pinned)),
)

const catStyle: Record<string, string> = {
  Penting: 'bg-rose-500/14 text-rose-700',
  Nyawit: 'bg-emerald-500/12 text-emerald-800',
  Random: 'bg-amber-500/14 text-amber-800',
  Jaket: 'bg-sky-500/12 text-horizon-blue',
  Kumpul: 'bg-emerald-500/12 text-emerald-800',
  Liburan: 'bg-amber-500/14 text-amber-800',
  Umum: 'bg-black/6 text-slate-body',
}
</script>

<template>
  <div class="max-w-5xl mx-auto px-4">
    <div class="flex flex-wrap items-end justify-between gap-2 mb-5">
      <div>
        <p class="text-xs font-semibold uppercase tracking-[0.08em] text-cerulean-deep">
          {{ store.siteContent.infoBoard.eyebrow }}
        </p>
        <h2 class="text-2xl sm:text-[28px] font-bold tracking-[-0.025em] text-deep-slate mt-0.5">
          {{ store.siteContent.infoBoard.title }}
        </h2>
      </div>
      <p class="text-xs sm:text-sm text-slate-mist">{{ store.siteContent.infoBoard.note }}</p>
    </div>

    <div v-if="sorted.length" class="grid gap-3.5 md:grid-cols-3">
      <article
        v-for="a in sorted"
        :key="a.id"
        class="apple-glass p-5 flex flex-col justify-between"
      >
        <div>
          <div class="flex items-center justify-between gap-2 mb-3">
            <span
              class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
              :class="catStyle[a.kategori] || catStyle.Umum"
            >
              {{ a.kategori }}
            </span>
            <span
              v-if="a.pinned"
              class="inline-flex items-center gap-1 text-[11px] font-medium text-slate-mist"
            >
              <Pin :size="12" class="text-cerulean-deep" /> Disematkan
            </span>
          </div>
          <h3 class="text-[15.5px] font-bold tracking-[-0.015em] text-deep-slate leading-snug">
            {{ a.judul }}
          </h3>
          <p class="text-[13.5px] text-slate-body mt-2 leading-relaxed">{{ a.isi }}</p>
        </div>
      </article>
    </div>

    <p v-else class="text-sm text-slate-mist">Belum ada pengumuman yang diterbitkan.</p>
  </div>
</template>

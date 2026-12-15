<script setup lang="ts">
import { computed } from 'vue'
import { ArrowUpRight, Disc3, FolderOpen } from 'lucide-vue-next'
import { useNevuaStore } from '../stores/nevua'
import CountdownCard from './CountdownCard.vue'
import InfoBoard from './InfoBoard.vue'

const store = useNevuaStore()

const previewMembers = computed(() => store.approvedMembers.slice(0, 6))
const extraMembers = computed(() => Math.max(0, store.approvedMembers.length - 6))

const featuredPoll = computed(() => store.quickPolls[0] || store.awards[0] || null)
const pollTotal = computed(() => {
  if (!featuredPoll.value) return 0
  return Object.values(featuredPoll.value.votes).reduce((a, b) => a + b, 0)
})
function pollPct(opt: string) {
  if (!featuredPoll.value || !pollTotal.value) return 0
  return Math.round(((featuredPoll.value.votes[opt] || 0) / pollTotal.value) * 100)
}

const latestNote = computed(() => store.approvedNotes[0] || null)
const featuredMerch = computed(() => store.approvedLapak[0] || null)
const latestWall = computed(() => store.approvedWall[0] || null)

const rupiah = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)

function initials(name: string) {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase()
}
</script>

<template>
  <div>
    <!-- HERO -->
    <section class="pt-28 sm:pt-32 pb-14 px-4">
      <div class="max-w-5xl mx-auto">
        <div class="text-center max-w-3xl mx-auto">
          <p data-enter class="text-[13px] font-semibold tracking-[0.04em] text-cerulean-deep">
            {{ store.siteContent.hero.eyebrow }}
          </p>
          <h1
            data-enter
            class="mt-2.5 text-4xl sm:text-6xl lg:text-[64px] font-bold tracking-[-0.04em] text-deep-slate leading-[1.06]"
          >
            {{ store.siteContent.hero.title }}
          </h1>
          <p
            data-enter="2"
            class="mt-4 text-base sm:text-[19px] text-slate-body max-w-2xl mx-auto leading-relaxed font-normal"
          >
            {{ store.siteContent.hero.description }}
          </p>

          <div data-enter="3" class="mt-7 flex flex-wrap items-center justify-center gap-3">
            <RouterLink to="/yearbook" class="btn btn-primary !px-6 !py-2.5 text-[14.5px]">
              Lihat anggota
            </RouterLink>
            <RouterLink to="/galeri" class="btn btn-ghost !px-6 !py-2.5 text-[14.5px]">
              Memory Vault
            </RouterLink>
          </div>
        </div>

        <!-- Panel Utama Hero: Hitung Mundur dalam satu bingkai Liquid Glass -->
        <div
          data-enter="2"
          class="mt-10 sm:mt-12 max-w-3xl mx-auto apple-glass p-5 sm:p-7 flex flex-col justify-between"
        >
          <CountdownCard />
          <div class="mt-5 pt-4 border-t border-black/6 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-mist tabular-nums">
            <span>{{ store.approvedMembers.length }} anggota tercatat</span>
            <span>{{ store.approvedAlbums.length }} album kegiatan</span>
            <span>{{ store.approvedNotes.length }} arsip belajar</span>
          </div>
        </div>
      </div>
    </section>

    <!-- PAPAN INFORMASI -->
    <section class="py-10 sm:py-12">
      <InfoBoard />
    </section>

    <!-- SHOWCASE BENTO LIVE PREVIEW -->
    <section class="py-10 sm:py-12 px-4">
      <div class="max-w-5xl mx-auto">
        <div class="mb-6">
          <p class="text-xs font-semibold uppercase tracking-[0.08em] text-cerulean-deep">
            Aktivitas terbaru
          </p>
          <h2 class="text-2xl sm:text-[28px] font-bold tracking-[-0.025em] text-deep-slate mt-0.5">
            Semua ruang dalam satu jendela
          </h2>
        </div>

        <!-- Baris 1: Galeri Memory Vault -->
        <RouterLink
          to="/galeri"
          class="apple-glass p-4 sm:p-5 updraft group flex flex-col justify-between"
        >
          <div v-if="store.approvedAlbums.length" class="grid grid-cols-2 md:grid-cols-4 gap-2.5">
            <div
              v-for="alb in store.approvedAlbums.slice(0, 4)"
              :key="alb.id"
              class="zoom-frame rounded-[14px] aspect-[4/3] bg-white/40"
            >
              <img v-if="alb.highlights?.[0]" :src="alb.highlights[0]" :alt="alb.judul" class="w-full h-full object-cover" />
              <div
                v-else
                class="w-full h-full bg-gradient-to-br from-sky-mist to-white/75 flex flex-col items-center justify-center p-2 text-center"
              >
                <FolderOpen :size="18" class="text-cerulean-deep mb-1" />
                <span class="text-[11px] font-semibold text-deep-slate line-clamp-2 leading-tight">{{ alb.judul }}</span>
              </div>
            </div>
          </div>
          <div v-else class="apple-tile min-h-[120px] grid place-items-center p-4 text-center">
            <p class="text-xs text-slate-mist">Belum ada album foto yang ditambahkan.</p>
          </div>
          <div class="flex items-center justify-between gap-2 mt-4 px-1">
            <div>
              <h3 class="text-[15.5px] font-bold text-deep-slate leading-tight">{{ store.siteContent.memoryVault.title }}</h3>
              <p class="text-xs text-slate-mist mt-0.5">{{ store.approvedAlbums.length }} album kegiatan · Google Drive</p>
            </div>
            <ArrowUpRight
              :size="18"
              class="text-slate-mist group-hover:text-deep-slate group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
            />
          </div>
        </RouterLink>

        <!-- Baris 2: Anggota (4) + Live Polling (4) + Arsip & Lapak (4) -->
        <div class="grid gap-4 md:grid-cols-3 mt-4">
          <!-- Direktori Anggota -->
          <RouterLink
            to="/yearbook"
            class="apple-glass p-5 updraft group flex flex-col justify-between"
          >
            <div>
              <div class="flex items-center justify-between gap-2 mb-4">
                <h3 class="text-[15.5px] font-bold text-deep-slate">Direktori Anggota</h3>
                <ArrowUpRight
                  :size="17"
                  class="text-slate-mist group-hover:text-deep-slate transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </div>
              <div v-if="previewMembers.length" class="flex flex-wrap gap-2">
                <span
                  v-for="m in previewMembers"
                  :key="m.id"
                  class="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-white/75 border border-white text-xs font-medium text-deep-slate"
                >
                  <span class="w-6 h-6 rounded-full bg-sky-mist text-horizon-blue grid place-items-center text-[10px] font-bold">
                    {{ initials(m.nama) }}
                  </span>
                  {{ m.panggilan }}
                </span>
                <span
                  v-if="extraMembers > 0"
                  class="inline-flex items-center px-3 py-1 rounded-full bg-black/5 text-xs font-semibold text-slate-mist"
                >
                  +{{ extraMembers }} lainnya
                </span>
              </div>
              <p v-else class="text-xs text-slate-mist">Belum ada profil anggota yang terdaftar.</p>
            </div>
            <p class="mt-5 text-xs text-slate-mist">
              Cari berdasarkan kota asal, asrama, atau kelas.
            </p>
          </RouterLink>

          <!-- Live Polling -->
          <RouterLink
            to="/awards"
            class="apple-glass p-5 updraft group flex flex-col justify-between"
          >
            <div>
              <div class="flex items-center justify-between gap-2 mb-3">
                <h3 class="text-[15.5px] font-bold text-deep-slate">Awards dan Polling</h3>
                <ArrowUpRight
                  :size="17"
                  class="text-slate-mist group-hover:text-deep-slate transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </div>
              <template v-if="featuredPoll">
                <p class="text-xs font-semibold text-slate-body mb-2.5">{{ featuredPoll.title }}</p>
                <div class="space-y-2">
                  <div v-for="opt in featuredPoll.options" :key="opt" class="space-y-1">
                    <div class="flex justify-between text-xs">
                      <span class="text-deep-slate font-medium">{{ opt }}</span>
                      <span class="text-slate-mist tabular-nums">{{ pollPct(opt) }}%</span>
                    </div>
                    <div class="h-1.5 rounded-full bg-black/6 overflow-hidden">
                      <div class="h-full rounded-full bg-cerulean" :style="{ width: `${pollPct(opt)}%` }" />
                    </div>
                  </div>
                </div>
              </template>
              <p v-else class="text-xs text-slate-mist">Belum ada nominasi atau polling yang dibuka.</p>
            </div>
            <p class="mt-4 text-xs text-slate-mist tabular-nums">
              {{ store.openPolls.length }} voting sedang dibuka
            </p>
          </RouterLink>

          <!-- Stack Arsip + Lapak -->
          <div class="flex flex-col gap-4">
            <RouterLink
              to="/arsip"
              class="apple-glass p-4 updraft group flex-1 flex flex-col justify-between"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-semibold text-cerulean-deep">Arsip Belajar</span>
                <ArrowUpRight :size="15" class="text-slate-mist group-hover:text-deep-slate" />
              </div>
              <div v-if="latestNote" class="mt-2">
                <p class="text-sm font-bold text-deep-slate leading-snug line-clamp-1">
                  {{ latestNote.judul }}
                </p>
                <p class="text-xs text-slate-mist mt-0.5">
                  {{ latestNote.mapel }} · Kelas {{ latestNote.jenjang }} · {{ store.approvedNotes.length }} materi
                </p>
              </div>
              <p v-else class="text-xs text-slate-mist mt-2">Belum ada materi belajar yang dibagikan.</p>
            </RouterLink>

            <RouterLink
              to="/lapak"
              class="apple-glass p-4 updraft group flex-1 flex items-center gap-3.5"
            >
              <div v-if="featuredMerch?.photoUrl" class="zoom-frame w-16 h-16 rounded-2xl shrink-0 bg-white/50">
                <img :src="featuredMerch.photoUrl" :alt="featuredMerch.nama" class="w-full h-full object-cover" />
              </div>
              <div class="min-w-0 flex-1">
                <div class="flex items-center justify-between gap-1">
                  <span class="text-xs font-semibold text-cerulean-deep">Lapak Nevua</span>
                  <ArrowUpRight :size="15" class="text-slate-mist group-hover:text-deep-slate" />
                </div>
                <p v-if="featuredMerch" class="text-sm font-bold text-deep-slate truncate mt-0.5">
                  {{ featuredMerch.nama }}
                </p>
                <p v-if="featuredMerch" class="text-xs text-slate-mist tabular-nums">
                  {{ rupiah(featuredMerch.harga) }} · {{ store.approvedLapak.length }} item
                </p>
                <p v-else class="text-xs text-slate-mist mt-1">Belum ada item di lapak.</p>
              </div>
            </RouterLink>
          </div>
        </div>

        <!-- Baris 3: Wall of Memories + Soundtrack -->
        <div class="grid gap-4 md:grid-cols-2 mt-4">
          <RouterLink to="/wall" class="apple-glass p-5 updraft group flex flex-col justify-between">
            <div class="flex items-center justify-between gap-2 mb-2.5">
              <span class="text-xs font-semibold text-cerulean-deep">Wall of Memories</span>
              <ArrowUpRight :size="16" class="text-slate-mist group-hover:text-deep-slate" />
            </div>
            <p v-if="latestWall" class="text-sm text-deep-slate leading-relaxed line-clamp-2">
              “{{ latestWall.message }}”
            </p>
            <p v-else class="text-sm text-slate-mist">Belum ada pesan yang ditampilkan.</p>
            <p class="text-xs text-slate-mist mt-2.5">
              {{ latestWall ? `${latestWall.authorName} · ` : '' }}{{ store.approvedWall.length }} pesan disetujui
            </p>
          </RouterLink>

          <RouterLink
            to="/soundtrack"
            class="apple-glass p-5 updraft group flex items-center justify-between gap-4"
          >
            <div class="flex items-center gap-3.5 min-w-0">
              <span class="w-12 h-12 rounded-2xl bg-deep-slate text-white grid place-items-center shrink-0">
                <Disc3 :size="24" />
              </span>
              <div class="min-w-0">
                <p class="text-xs font-semibold text-cerulean-deep">Soundtrack Angkatan</p>
                <h3 class="text-sm font-bold text-deep-slate mt-0.5 truncate">
                  Playlist Spotify dan YouTube NEVUA
                </h3>
                <p class="text-xs text-slate-mist truncate mt-0.5">
                  {{
                    store.soundtrack.memories.length
                      ? store.soundtrack.memories.map((m) => m.judul).join(' · ')
                      : 'Belum ada catatan lagu'
                  }}
                </p>
              </div>
            </div>
            <ArrowUpRight :size="17" class="text-slate-mist group-hover:text-deep-slate shrink-0" />
          </RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>

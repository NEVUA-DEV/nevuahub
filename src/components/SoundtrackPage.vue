<script setup lang="ts">
import { computed, ref } from 'vue'
import { Disc3, Pause, Play } from 'lucide-vue-next'
import { useNevuaStore } from '../stores/nevua'

const store = useNevuaStore()
const activeTab = ref<'spotify' | 'youtube'>('spotify')
const visualizerPaused = ref(false)

const eqBars = Array.from({ length: 24 }, (_, i) => ({
  delay: `${(i % 6) * 0.14}s`,
  dur: `${0.75 + ((i * 37) % 55) / 100}s`,
  h: `${28 + ((i * 47) % 62)}%`,
}))

const embedSrc = computed(() =>
  activeTab.value === 'spotify' ? store.soundtrack.spotifyEmbed : store.soundtrack.youtubeEmbed,
)
</script>

<template>
  <div class="pt-26 pb-8 max-w-5xl mx-auto px-4">
    <header class="mb-7 max-w-2xl">
      <p class="text-xs font-semibold uppercase tracking-[0.08em] text-cerulean-deep">
        {{ store.siteContent.soundtrack.eyebrow }}
      </p>
      <h1 class="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-deep-slate mt-1">
        {{ store.siteContent.soundtrack.title }}
      </h1>
      <p class="text-sm sm:text-base text-slate-body mt-1.5">
        {{ store.siteContent.soundtrack.description }}
      </p>
    </header>

    <div class="apple-glass p-5 sm:p-6 mb-6">
      <div class="flex flex-wrap items-center justify-between gap-4 pb-5 mb-5 border-b border-black/6">
        <div class="flex items-center gap-4">
          <span class="grid place-items-center w-12 h-12 rounded-2xl bg-deep-slate text-white shrink-0">
            <Disc3
              :size="28"
              class="vinyl-spin"
              :style="{ animationPlayState: visualizerPaused ? 'paused' : 'running' }"
            />
          </span>
          <div class="flex items-end gap-1 h-9" aria-hidden="true">
            <span
              v-for="(b, i) in eqBars"
              :key="i"
              class="eq-bar w-1.5 rounded-full bg-cerulean"
              :style="{
                animationDelay: b.delay,
                animationDuration: b.dur,
                height: b.h,
                animationPlayState: visualizerPaused ? 'paused' : 'running',
              }"
            />
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            class="btn btn-ghost !py-1.5 !px-3.5 text-xs"
            @click="visualizerPaused = !visualizerPaused"
          >
            <Play v-if="visualizerPaused" :size="13" />
            <Pause v-else :size="13" />
            {{ visualizerPaused ? 'Putar visual' : 'Jeda visual' }}
          </button>

          <div class="apple-segment" role="tablist">
            <button
              v-for="t in (['spotify', 'youtube'] as const)"
              :key="t"
              type="button"
              role="tab"
              class="apple-segment-btn capitalize"
              :aria-selected="activeTab === t"
              @click="activeTab = t"
            >
              {{ t }}
            </button>
          </div>
        </div>
      </div>

      <div class="rounded-[18px] overflow-hidden bg-white/40 border border-white/80">
        <iframe
          v-if="embedSrc"
          :key="activeTab"
          :src="embedSrc"
          width="100%"
          height="380"
          style="border: 0; display: block"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
          :title="activeTab === 'spotify' ? 'Playlist Spotify Angkatan 13' : 'Playlist YouTube Angkatan 13'"
        />
        <div v-else class="min-h-[220px] grid place-items-center p-6 text-center text-sm text-slate-mist">
          Tautan playlist {{ activeTab === 'spotify' ? 'Spotify' : 'YouTube' }} belum diatur.
        </div>
      </div>
    </div>

    <section class="mt-9">
      <h2 class="text-xl font-bold tracking-[-0.02em] text-deep-slate mb-4">Catatan lagu</h2>
      <div v-if="store.soundtrack.memories.length" class="grid gap-4 md:grid-cols-3">
        <article v-for="m in store.soundtrack.memories" :key="m.id" class="apple-glass p-5">
          <h3 class="font-bold text-deep-slate">{{ m.judul }}</h3>
          <p class="text-sm text-slate-body mt-1.5 leading-relaxed">{{ m.cerita }}</p>
        </article>
      </div>
      <p v-else class="text-sm text-slate-mist">Belum ada catatan lagu yang ditambahkan.</p>
    </section>
  </div>
</template>

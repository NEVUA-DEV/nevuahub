<script setup lang="ts">
import { computed, ref } from 'vue'
import { Disc3, Pause, Play, Plus } from 'lucide-vue-next'
import { useNevuaStore } from '../stores/nevua'

const store = useNevuaStore()
const activeTab = ref<'spotify' | 'youtube'>('spotify')
const visualizerPaused = ref(false)
const showForm = ref(false)
const submitting = ref(false)
const sentNotice = ref('')
const errorNotice = ref('')
const form = ref<{ title: string; platform: 'spotify' | 'youtube'; url: string }>({
  title: '',
  platform: 'spotify',
  url: '',
})

const eqBars = Array.from({ length: 24 }, (_, i) => ({
  delay: `${(i % 6) * 0.14}s`,
  dur: `${0.75 + ((i * 37) % 55) / 100}s`,
  h: `${28 + ((i * 47) % 62)}%`,
}))

const embedSrc = computed(() =>
  activeTab.value === 'spotify' ? store.soundtrack.spotifyEmbed : store.soundtrack.youtubeEmbed,
)

async function submitPlaylist() {
  if (submitting.value) return
  submitting.value = true
  sentNotice.value = ''
  errorNotice.value = ''
  try {
    await store.submitSoundtrackPlaylist({ ...form.value })
    form.value = { title: '', platform: 'spotify', url: '' }
    showForm.value = false
    sentNotice.value = 'Playlist langsung tampil. Admin dapat menghapus kiriman yang tidak sesuai.'
  } catch (error) {
    errorNotice.value = error instanceof Error ? error.message : 'Playlist gagal dikirim. Coba lagi.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="pt-26 pb-8 max-w-5xl mx-auto px-4">
    <header class="flex flex-wrap items-end justify-between gap-4 mb-7">
      <div class="max-w-2xl">
        <p class="text-xs font-semibold uppercase tracking-[0.08em] text-cerulean-deep">
          {{ store.siteContent.soundtrack.eyebrow }}
        </p>
        <h1 class="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-deep-slate mt-1">
          {{ store.siteContent.soundtrack.title }}
        </h1>
        <p class="text-sm sm:text-base text-slate-body mt-1.5">
          {{ store.siteContent.soundtrack.description }}
        </p>
      </div>
      <button
        v-if="store.isMember"
        type="button"
        class="btn btn-primary"
        @click="showForm = !showForm"
      >
        <Plus :size="15" /> {{ showForm ? 'Tutup formulir' : 'Tambah playlist' }}
      </button>
    </header>

    <div
      v-if="!store.isMember"
      class="apple-glass !rounded-2xl p-4 sm:p-5 mb-6 flex flex-wrap items-center justify-between gap-3"
    >
      <p class="text-sm text-deep-slate">
        Punya playlist Spotify atau YouTube? Masuk sebagai anggota terverifikasi untuk mengirimkannya.
      </p>
      <button type="button" class="btn btn-primary !py-1.5 !px-4 text-xs" @click="store.authModalOpen = true">
        Masuk
      </button>
    </div>

    <p
      v-if="sentNotice"
      role="status"
      class="mb-5 px-4 py-3 rounded-2xl bg-emerald-50/90 border border-emerald-200 text-emerald-800 text-sm"
    >
      {{ sentNotice }}
    </p>
    <p
      v-if="errorNotice"
      role="alert"
      class="mb-5 px-4 py-3 rounded-2xl bg-rose-50/90 border border-rose-200 text-rose-800 text-sm"
    >
      {{ errorNotice }}
    </p>

    <Transition name="fade">
      <form
        v-if="showForm"
        class="apple-glass p-5 sm:p-6 max-w-2xl mb-7 grid gap-3 sm:grid-cols-2"
        @submit.prevent="submitPlaylist"
      >
        <label class="block sm:col-span-2">
          <span class="text-xs font-semibold text-slate-body">Judul playlist</span>
          <input
            v-model="form.title"
            required
            maxlength="100"
            class="mt-1 field"
            placeholder="Contoh: Lagu-lagu Angkatan 13"
          />
        </label>
        <label class="block">
          <span class="text-xs font-semibold text-slate-body">Platform</span>
          <select v-model="form.platform" class="mt-1 field">
            <option value="spotify">Spotify</option>
            <option value="youtube">YouTube</option>
          </select>
        </label>
        <label class="block">
          <span class="text-xs font-semibold text-slate-body">Tautan playlist</span>
          <input
            v-model="form.url"
            required
            type="url"
            class="mt-1 field"
            :placeholder="form.platform === 'spotify' ? 'https://open.spotify.com/playlist/...' : 'https://www.youtube.com/playlist?list=...'"
          />
        </label>
        <p class="sm:col-span-2 text-xs text-slate-mist">
          Playlist langsung tampil setelah dikirim. Admin dapat menghapus kiriman yang tidak sesuai.
        </p>
        <div class="sm:col-span-2 flex justify-end gap-2 pt-1">
          <button type="button" class="btn btn-ghost" @click="showForm = false">Batal</button>
          <button type="submit" class="btn btn-primary" :disabled="submitting">
            {{ submitting ? 'Mengirim...' : 'Kirim playlist' }}
          </button>
        </div>
      </form>
    </Transition>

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

    <section class="mt-9">
      <div class="mb-4">
        <h2 class="text-xl font-bold tracking-[-0.02em] text-deep-slate">Playlist anggota</h2>
        <p class="text-sm text-slate-mist mt-1">Pilihan Spotify dan YouTube dari teman-teman angkatan.</p>
      </div>
      <div v-if="store.approvedSoundtrackPlaylists.length" class="grid gap-4 lg:grid-cols-2">
        <article
          v-for="playlist in store.approvedSoundtrackPlaylists"
          :key="playlist.id"
          class="apple-glass p-4 sm:p-5 min-w-0"
        >
          <div class="flex items-center justify-between gap-3 mb-3">
            <h3 class="font-bold text-deep-slate truncate">{{ playlist.title }}</h3>
            <span class="shrink-0 rounded-full bg-cerulean/10 px-2.5 py-1 text-[11px] font-semibold capitalize text-horizon-blue">
              {{ playlist.platform }}
            </span>
          </div>
          <iframe
            :src="playlist.embedUrl"
            width="100%"
            :height="playlist.platform === 'spotify' ? 380 : 315"
            style="border: 0; display: block"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
            :title="`${playlist.title} - ${playlist.platform}`"
            class="rounded-xl"
          />
          <p class="text-xs text-slate-mist mt-3">Dikirim oleh {{ playlist.submittedBy }}</p>
        </article>
      </div>
      <p v-else class="text-sm text-slate-mist">Belum ada playlist dari anggota.</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { EyeOff, Send, ShieldCheck, UserRound } from 'lucide-vue-next'
import { useNevuaStore } from '../stores/nevua'

const store = useNevuaStore()
const message = ref('')
const anonymous = ref(false)
const sent = ref(false)

const sorted = computed(() => [...store.approvedWall].sort((a, b) => b.createdAt - a.createdAt))

const columns = computed(() => {
  const cols: (typeof sorted.value)[] = [[], [], []]
  sorted.value.forEach((p, i) => cols[i % 3].push(p))
  return cols
})

async function submit() {
  if (!message.value.trim()) return
  await store.submitWallPost(message.value, anonymous.value)
  message.value = ''
  sent.value = true
  window.setTimeout(() => (sent.value = false), 3500)
}

function timeAgo(ts: number) {
  const d = Math.floor((Date.now() - ts) / 86400000)
  if (d <= 0) return 'hari ini'
  if (d === 1) return 'kemarin'
  if (d < 30) return `${d} hari lalu`
  return new Date(ts).toLocaleDateString('id-ID', { day: 'numeric', month: 'long' })
}
</script>

<template>
  <div class="pt-26 pb-8 max-w-5xl mx-auto px-4">
    <header class="mb-7 max-w-2xl">
      <p class="text-xs font-semibold uppercase tracking-[0.08em] text-cerulean-deep">
        {{ store.siteContent.wall.eyebrow }}
      </p>
      <h1 class="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-deep-slate mt-1">
        {{ store.siteContent.wall.title }}
      </h1>
      <p class="text-sm sm:text-base text-slate-body mt-1.5">
        {{ store.siteContent.wall.description }}
      </p>
    </header>

    <div v-if="store.isMember" class="apple-glass p-5 sm:p-6 max-w-2xl mb-9">
      <div class="flex items-center justify-between mb-2.5">
        <label for="wall-msg" class="text-sm font-semibold text-deep-slate">
          Tulis pesan untuk angkatan
        </label>
        <span class="text-xs text-slate-mist tabular-nums">{{ message.length }}/400</span>
      </div>
      <textarea
        id="wall-msg"
        v-model="message"
        rows="3"
        maxlength="400"
        placeholder="Tulis kesan, doa, atau pesan untuk teman seangkatan"
        class="field resize-none"
      />
      <div class="flex items-center justify-between mt-3.5 flex-wrap gap-3">
        <label class="flex items-center gap-2 text-sm text-slate-body cursor-pointer select-none">
          <input v-model="anonymous" type="checkbox" class="w-4 h-4 accent-[#0071e3] rounded" />
          <EyeOff :size="15" class="text-slate-mist" /> Kirim sebagai Anonim
        </label>
        <button
          type="button"
          :disabled="!message.trim()"
          class="btn btn-primary disabled:opacity-50"
          @click="submit"
        >
          <Send :size="14" /> Kirim pesan
        </button>
      </div>
      <p v-if="sent" class="mt-3 flex items-center gap-1.5 text-xs text-emerald-700 font-medium">
        <ShieldCheck :size="14" /> Pesan langsung tampil. Admin dapat menghapus kiriman yang tidak sesuai.
      </p>
    </div>

    <div
      v-else
      class="apple-glass !rounded-2xl p-4 sm:p-5 max-w-2xl mb-9 flex flex-wrap items-center justify-between gap-3"
    >
      <p class="text-sm text-deep-slate">
        Masuk sebagai anggota terverifikasi untuk menulis pesan di papan ini.
      </p>
      <button type="button" class="btn btn-primary !py-1.5 !px-4 text-xs" @click="store.authModalOpen = true">
        Masuk
      </button>
    </div>

    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 items-start">
      <div v-for="(col, ci) in columns" :key="ci" class="space-y-4">
        <TransitionGroup name="filter" tag="div" class="relative space-y-4">
          <article v-for="w in col" :key="w.id" class="apple-glass p-5 updraft">
            <p class="text-[14px] text-deep-slate leading-relaxed mb-4">{{ w.message }}</p>
            <div class="flex items-center justify-between pt-3 border-t border-black/6">
              <span class="flex items-center gap-2 text-xs font-semibold text-deep-slate">
                <span class="grid place-items-center w-7 h-7 rounded-full bg-white/85 border border-white text-cerulean-deep shadow-xs">
                  <UserRound v-if="w.anonymous" :size="13" />
                  <template v-else>{{ w.authorName.charAt(0).toUpperCase() }}</template>
                </span>
                {{ w.authorName }}
              </span>
              <span class="text-xs text-slate-mist">{{ timeAgo(w.createdAt) }}</span>
            </div>
          </article>
        </TransitionGroup>
      </div>
    </div>

    <p v-if="!sorted.length" class="text-center text-sm text-slate-mist py-16">
      Belum ada pesan yang ditampilkan.
    </p>
  </div>
</template>

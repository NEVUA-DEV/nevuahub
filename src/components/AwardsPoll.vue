<script setup lang="ts">
import { computed, ref } from 'vue'
import { Award, CheckCircle2, Lock, TrendingUp } from 'lucide-vue-next'
import { useNevuaStore } from '../stores/nevua'
import type { Poll } from '../types'

const store = useNevuaStore()
const tab = ref<'award' | 'poll'>('award')
const burstAt = ref<{
  pollId: string
  option: string
  seeds: { dx: number; dy: number; color: string; delay: number }[]
} | null>(null)

const list = computed(() => (tab.value === 'award' ? store.awards : store.quickPolls))

function totalVotes(p: Poll): number {
  return Object.values(p.votes).reduce((a, b) => a + b, 0)
}

function pct(p: Poll, opt: string): number {
  const t = totalVotes(p)
  return t ? Math.round(((p.votes[opt] || 0) / t) * 100) : 0
}

async function castVote(p: Poll, opt: string) {
  if (!store.isMember || store.hasVoted(p.id) || p.status !== 'open') return
  const ok = await store.vote(p.id, opt)
  if (!ok) return

  const seeds = Array.from({ length: 14 }, (_, i) => {
    const angle = (i / 14) * Math.PI * 2
    const dist = 38 + (i % 3) * 24
    return {
      dx: Math.round(Math.cos(angle) * dist),
      dy: Math.round(Math.sin(angle) * dist * 0.7),
      color: i % 2 === 0 ? '#007aff' : '#f59e0b',
      delay: i * 18,
    }
  })
  burstAt.value = { pollId: p.id, option: opt, seeds }
  window.setTimeout(() => {
    if (burstAt.value?.pollId === p.id) burstAt.value = null
  }, 1400)
}
</script>

<template>
  <div class="pt-26 pb-8 max-w-5xl mx-auto px-4">
    <header class="flex flex-wrap items-end justify-between gap-4 mb-7">
      <div class="max-w-xl">
        <p class="text-xs font-semibold uppercase tracking-[0.08em] text-cerulean-deep">
          {{ store.siteContent.awards.eyebrow }}
        </p>
        <h1 class="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-deep-slate mt-1">
          {{ store.siteContent.awards.title }}
        </h1>
        <p class="text-sm sm:text-base text-slate-body mt-1.5">
          {{ store.siteContent.awards.description }}
        </p>
      </div>

      <div class="apple-segment" role="tablist">
        <button
          type="button"
          role="tab"
          class="apple-segment-btn"
          :aria-selected="tab === 'award'"
          @click="tab = 'award'"
        >
          <Award :size="14" /> Nevua Awards
        </button>
        <button
          type="button"
          role="tab"
          class="apple-segment-btn"
          :aria-selected="tab === 'poll'"
          @click="tab = 'poll'"
        >
          <TrendingUp :size="14" /> Polling Cepat
        </button>
      </div>
    </header>

    <div
      v-if="!store.isMember"
      class="mb-6 apple-glass !rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm"
    >
      <span class="flex items-center gap-2 text-deep-slate">
        <Lock :size="15" class="text-cerulean-deep shrink-0" />
        Masuk dan verifikasi kode angkatan untuk ikut memberikan suara.
      </span>
      <button
        type="button"
        class="btn btn-primary !py-1.5 !px-3.5 text-xs"
        @click="store.authModalOpen = true"
      >
        Masuk dulu
      </button>
    </div>

    <TransitionGroup name="filter" tag="div" class="relative grid gap-5 md:grid-cols-2">
      <article v-for="p in list" :key="p.id" class="apple-glass p-6">
        <div class="flex items-start justify-between gap-3 mb-4">
          <div>
            <h2 class="font-bold text-lg tracking-[-0.02em] text-deep-slate leading-snug">
              {{ p.title }}
            </h2>
            <p class="text-sm text-slate-body mt-0.5">{{ p.desc }}</p>
          </div>
          <span
            class="shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
            :class="
              p.status === 'open'
                ? 'bg-emerald-500/12 text-emerald-800'
                : 'bg-black/6 text-slate-mist'
            "
          >
            {{ p.status === 'open' ? 'Dibuka' : 'Ditutup' }}
          </span>
        </div>

        <div class="space-y-2.5">
          <div v-for="opt in p.options" :key="opt" class="relative">
            <button
              type="button"
              :disabled="!store.isMember || store.hasVoted(p.id) || p.status !== 'open'"
              class="w-full text-left px-4 py-3 rounded-2xl border transition-all relative overflow-hidden disabled:cursor-default"
              :class="
                store.hasVoted(p.id) && store.myVotes[p.id] === opt
                  ? 'border-cerulean/50 bg-white/90'
                  : 'border-white/80 bg-white/55 hover:bg-white/85'
              "
              @click="castVote(p, opt)"
            >
              <span
                class="absolute inset-y-0 left-0 progress-fluid opacity-18"
                :style="{ width: `${pct(p, opt)}%` }"
              />
              <span class="relative flex items-center justify-between gap-2">
                <span class="text-sm font-semibold text-deep-slate flex items-center gap-1.5">
                  {{ opt }}
                  <CheckCircle2
                    v-if="store.hasVoted(p.id) && store.myVotes[p.id] === opt"
                    :size="15"
                    class="text-cerulean"
                  />
                </span>
                <span class="text-xs font-bold text-cerulean-deep tabular-nums">{{ pct(p, opt) }}%</span>
              </span>
            </button>

            <span
              v-if="burstAt && burstAt.pollId === p.id && burstAt.option === opt"
              class="absolute inset-0 pointer-events-none z-20"
              aria-hidden="true"
            >
              <span
                v-for="(s, si) in burstAt.seeds"
                :key="si"
                class="sparkle absolute w-2 h-2 rounded-full"
                :style="{
                  left: '50%',
                  top: '50%',
                  background: s.color,
                  '--dx': `${s.dx}px`,
                  '--dy': `${s.dy}px`,
                  animationDelay: `${s.delay}ms`,
                }"
              />
            </span>
          </div>
        </div>

        <p class="text-xs text-slate-mist mt-4 text-right tabular-nums">
          {{ totalVotes(p) }} suara masuk
          <span v-if="store.hasVoted(p.id)"> · sudah memilih</span>
        </p>
      </article>
    </TransitionGroup>

    <p v-if="!list.length" class="text-center text-sm text-slate-mist py-16">
      Belum ada {{ tab === 'award' ? 'nominasi award' : 'polling' }} yang dibuka.
    </p>
  </div>
</template>

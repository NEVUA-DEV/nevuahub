<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useNevuaStore } from '../stores/nevua'
import { formatAgendaDateTime } from '../utils/url'

const store = useNevuaStore()

const days = ref('00')
const hours = ref('00')
const minutes = ref('00')
const seconds = ref('00')
const selectedId = ref('')
let timer: number | undefined

const agendas = computed(() => store.sortedCountdownAgendas)

watch(
  agendas,
  (list) => {
    if (!list.length) {
      selectedId.value = ''
      return
    }
    if (!list.some((a) => a.id === selectedId.value)) {
      selectedId.value = list[0].id
    }
  },
  { immediate: true },
)

const activeAgenda = computed(
  () => agendas.value.find((a) => a.id === selectedId.value) || agendas.value[0] || null,
)

function pad(n: number) {
  return String(Math.max(0, n)).padStart(2, '0')
}

function tick() {
  const target = activeAgenda.value?.target
  if (!target) {
    days.value = '00'
    hours.value = '00'
    minutes.value = '00'
    seconds.value = '00'
    return
  }
  const diff = new Date(target).getTime() - Date.now()
  if (Number.isNaN(diff) || diff <= 0) {
    days.value = '00'
    hours.value = '00'
    minutes.value = '00'
    seconds.value = '00'
    return
  }
  const s = Math.floor(diff / 1000)
  days.value = pad(Math.floor(s / 86400))
  hours.value = pad(Math.floor((s % 86400) / 3600))
  minutes.value = pad(Math.floor((s % 3600) / 60))
  seconds.value = pad(s % 60)
}

watch(activeAgenda, () => tick(), { immediate: true })

onMounted(() => {
  tick()
  timer = window.setInterval(tick, 1000)
})
onUnmounted(() => clearInterval(timer))

const cells = [
  { get: () => days.value, label: 'Hari' },
  { get: () => hours.value, label: 'Jam' },
  { get: () => minutes.value, label: 'Menit' },
  { get: () => seconds.value, label: 'Detik' },
]

function agendaBadge(target: string): string {
  const diff = new Date(target).getTime() - Date.now()
  if (Number.isNaN(diff) || diff <= 0) return 'Selesai'
  const d = Math.floor(diff / 86400000)
  return d <= 0 ? 'Hari ini' : `H-${d}`
}
</script>

<template>
  <div class="flex flex-col justify-between h-full">
    <div v-if="agendas.length > 1" class="flex flex-wrap gap-1.5 mb-4">
      <button
        v-for="ag in agendas"
        :key="ag.id"
        type="button"
        class="chip inline-flex items-center gap-1.5 !py-1 !px-3 text-xs"
        :aria-pressed="activeAgenda?.id === ag.id"
        @click="selectedId = ag.id"
      >
        <span>{{ ag.title }}</span>
        <span
          class="text-[10px] font-bold px-1.5 py-0.2 rounded-full tabular-nums"
          :class="
            activeAgenda?.id === ag.id
              ? 'bg-white/20 text-white'
              : 'bg-cerulean/12 text-cerulean-deep'
          "
        >
          {{ agendaBadge(ag.target) }}
        </span>
      </button>
    </div>

    <div class="flex flex-wrap items-baseline justify-between gap-2 mb-4">
      <div>
        <p class="text-xs font-semibold uppercase tracking-[0.08em] text-cerulean-deep">
          {{ activeAgenda?.label || 'Hitung mundur' }}
        </p>
        <h2 class="text-lg font-bold tracking-[-0.02em] text-deep-slate mt-0.5">
          {{ activeAgenda?.title || 'Haflah dan Wisuda' }}
        </h2>
        <p v-if="activeAgenda?.note" class="text-xs text-slate-body mt-0.5">
          {{ activeAgenda.note }}
        </p>
      </div>
      <span class="text-xs font-medium text-slate-mist tabular-nums">
        {{ formatAgendaDateTime(activeAgenda?.target) }}
      </span>
    </div>

    <div class="grid grid-cols-4 gap-2 sm:gap-2.5">
      <div
        v-for="c in cells"
        :key="c.label"
        class="apple-tile py-3.5 px-2 text-center"
      >
        <div class="digit-cell h-9 sm:h-10 grid place-items-center">
          <Transition name="digit-flip" mode="out-in">
            <span
              :key="c.get()"
              class="text-2xl sm:text-[32px] font-bold tracking-[-0.03em] text-deep-slate tabular-nums leading-none"
            >
              {{ c.get() }}
            </span>
          </Transition>
        </div>
        <span class="block mt-1.5 text-[11px] font-medium text-slate-mist">{{ c.label }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  BookOpen,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  MessagesSquare,
  Music,
  ShoppingBag,
  X,
} from 'lucide-vue-next'
import { useNevuaStore } from '../stores/nevua'
import AuthModal from './AuthModal.vue'

const store = useNevuaStore()
const router = useRouter()

const mobileOpen = ref(false)
const moreOpen = ref(false)

const showAuth = computed({
  get: () => store.authModalOpen,
  set: (v: boolean) => (store.authModalOpen = v),
})

const primaryLinks = [
  { to: '/', label: 'Beranda' },
  { to: '/yearbook', label: 'Anggota' },
  { to: '/galeri', label: 'Galeri' },
  { to: '/awards', label: 'Awards' },
]

const moreLinks = [
  { to: '/wall', label: 'Wall of Memories', desc: 'Papan pesan terbuka dan anonim', icon: MessagesSquare },
  { to: '/arsip', label: 'Arsip Belajar', desc: 'Rangkuman dan kisi-kisi ujian', icon: BookOpen },
  { to: '/lapak', label: 'Lapak Nevua', desc: 'Merch angkatan dan usaha teman', icon: ShoppingBag },
  { to: '/soundtrack', label: 'Soundtrack', desc: 'Playlist Spotify dan YouTube', icon: Music },
]

const allLinks = [
  ...primaryLinks,
  ...moreLinks.map(({ to, label }) => ({ to, label })),
]

const isActive = (to: string) =>
  to === '/' ? router.currentRoute.value.path === '/' : router.currentRoute.value.path.startsWith(to)

const isMoreActive = computed(() => moreLinks.some((l) => isActive(l.to)))

watch(
  () => router.currentRoute.value.path,
  () => {
    mobileOpen.value = false
    moreOpen.value = false
  },
)

function onDocClick() {
  moreOpen.value = false
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    moreOpen.value = false
    mobileOpen.value = false
  }
}

onMounted(() => {
  window.addEventListener('click', onDocClick)
  window.addEventListener('keydown', onKey)
})
onUnmounted(() => {
  window.removeEventListener('click', onDocClick)
  window.removeEventListener('keydown', onKey)
})

async function handleLogout() {
  await store.logout()
  if (router.currentRoute.value.meta.requiresAdmin) router.push('/')
}
</script>

<template>
  <header class="fixed top-3.5 inset-x-0 z-40 px-4 pointer-events-none">
    <nav
      class="pointer-events-auto max-w-5xl mx-auto h-14 px-2.5 sm:px-3 rounded-full apple-chrome flex items-center justify-between gap-2 relative"
      aria-label="Menu utama"
    >
      <!-- Wordmark -->
      <RouterLink
        to="/"
        class="flex items-center gap-2.5 pl-1.5 pr-2 py-1 rounded-full hover:bg-white/50 transition-colors shrink-0"
        aria-label="NevuaHub, ke beranda"
      >
        <span
          class="grid place-items-center w-8 h-8 rounded-full bg-deep-slate text-white text-xs font-bold tracking-tight"
        >
          13
        </span>
        <span class="font-bold text-[15px] text-deep-slate tracking-[-0.02em]">NevuaHub</span>
      </RouterLink>

      <!-- Desktop primary nav -->
      <div class="hidden lg:flex items-center gap-0.5">
        <RouterLink
          v-for="l in primaryLinks"
          :key="l.to"
          :to="l.to"
          :aria-current="isActive(l.to) ? 'page' : undefined"
          class="px-3.5 py-1.5 rounded-full text-[13.5px] font-medium transition-all inline-flex items-center gap-1.5"
          :class="
            isActive(l.to)
              ? 'bg-white/90 text-deep-slate font-semibold shadow-xs'
              : 'text-slate-body hover:text-deep-slate hover:bg-white/45'
          "
        >
          {{ l.label }}
        </RouterLink>

        <!-- Dropdown Lainnya -->
        <div class="relative" @click.stop>
          <button
            type="button"
            class="px-3.5 py-1.5 rounded-full text-[13.5px] font-medium transition-all inline-flex items-center gap-1"
            :class="
              isMoreActive || moreOpen
                ? 'bg-white/90 text-deep-slate font-semibold shadow-xs'
                : 'text-slate-body hover:text-deep-slate hover:bg-white/45'
            "
            :aria-expanded="moreOpen"
            @click="moreOpen = !moreOpen"
          >
            Lainnya
            <ChevronDown
              :size="14"
              class="transition-transform duration-200"
              :class="{ 'rotate-180': moreOpen }"
            />
          </button>

          <Transition name="fade">
            <div
              v-if="moreOpen"
              class="absolute right-0 top-12 w-72 apple-sheet p-2 pop-in"
            >
              <RouterLink
                v-for="item in moreLinks"
                :key="item.to"
                :to="item.to"
                class="flex items-start gap-3 p-2.5 rounded-2xl transition-colors"
                :class="isActive(item.to) ? 'bg-sky-mist/90' : 'hover:bg-white/80'"
              >
                <span class="w-9 h-9 rounded-xl bg-white/90 border border-white text-cerulean-deep grid place-items-center shrink-0 shadow-xs">
                  <component :is="item.icon" :size="16" />
                </span>
                <div class="min-w-0">
                  <p class="text-[13.5px] font-semibold text-deep-slate leading-tight">{{ item.label }}</p>
                  <p class="text-xs text-slate-mist mt-0.5 leading-snug">{{ item.desc }}</p>
                </div>
              </RouterLink>
            </div>
          </Transition>
        </div>
      </div>

      <!-- Right actions -->
      <div class="flex items-center gap-1.5 shrink-0">
        <template v-if="store.user">
          <span class="hidden sm:inline text-[13px] font-medium text-slate-body pl-2 pr-1 truncate max-w-[140px]">
            {{ store.user.name.split(' ')[0] }}
          </span>
          <button
            v-if="!store.isMember"
            type="button"
            class="btn btn-primary !py-1.5 !px-3.5 text-xs"
            @click="showAuth = true"
          >
            Verifikasi
          </button>
          <RouterLink
            v-if="store.isAdmin"
            to="/admin"
            class="w-9 h-9 rounded-full grid place-items-center text-slate-body hover:bg-white/75 hover:text-deep-slate transition-colors"
            title="Dashboard Admin"
            aria-label="Dashboard Admin"
          >
            <LayoutDashboard :size="16" />
          </RouterLink>
          <button
            type="button"
            class="w-9 h-9 rounded-full grid place-items-center text-slate-body hover:bg-white/75 hover:text-deep-slate transition-colors"
            title="Keluar"
            aria-label="Keluar"
            @click="handleLogout"
          >
            <LogOut :size="16" />
          </button>
        </template>
        <button v-else type="button" class="btn btn-primary !py-2 !px-4 text-[13px]" @click="showAuth = true">
          Masuk
        </button>

        <button
          type="button"
          class="lg:hidden w-9 h-9 rounded-full grid place-items-center text-deep-slate hover:bg-white/70 transition-colors"
          :aria-expanded="mobileOpen"
          :aria-label="mobileOpen ? 'Tutup menu' : 'Buka menu'"
          @click="mobileOpen = !mobileOpen"
        >
          <Menu v-if="!mobileOpen" :size="18" />
          <X v-else :size="18" />
        </button>
      </div>
    </nav>

    <!-- Mobile liquid glass sheet -->
    <Transition name="fade">
      <div
        v-if="mobileOpen"
        class="pointer-events-auto lg:hidden max-w-5xl mx-auto mt-2 apple-sheet p-2.5 max-h-[calc(100vh-6rem)] overflow-y-auto pop-in"
      >
        <RouterLink
          v-for="l in allLinks"
          :key="l.to"
          :to="l.to"
          class="flex items-center justify-between px-4 py-3 rounded-2xl text-[15px] font-medium transition-colors"
          :class="isActive(l.to) ? 'bg-white text-deep-slate font-semibold shadow-xs' : 'text-slate-body hover:bg-white/60'"
        >
          <span>{{ l.label }}</span>
        </RouterLink>
        <div class="my-1.5 h-px bg-black/5 mx-3" />
        <RouterLink
          to="/admin"
          class="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl text-sm font-medium text-slate-mist hover:bg-white/60"
        >
          <LayoutDashboard :size="15" /> Pengaturan Admin
        </RouterLink>
      </div>
    </Transition>

    <Teleport to="body">
      <AuthModal v-if="showAuth" @close="showAuth = false" />
    </Teleport>
  </header>
</template>

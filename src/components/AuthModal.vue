<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { CheckCircle2, KeyRound, Loader2, Lock, Mail, ShieldCheck, User, X } from 'lucide-vue-next'
import { useNevuaStore } from '../stores/nevua'

const emit = defineEmits<{ (e: 'close'): void }>()
const store = useNevuaStore()

const mode = ref<'login' | 'register' | 'code'>(
  store.user && !store.isMember ? 'code' : 'login',
)
const name = ref('')
const email = ref('')
const password = ref('')
const code = ref('')
const loading = ref(false)
const error = ref('')
const success = ref('')

async function submit() {
  error.value = ''
  success.value = ''
  loading.value = true
  try {
    if (mode.value === 'login') {
      await store.loginEmail(email.value, password.value)
      if (store.user && !store.isMember) {
        mode.value = 'code'
        return
      }
      emit('close')
    } else if (mode.value === 'register') {
      if (!name.value.trim()) {
        error.value = 'Isi nama lengkap terlebih dahulu.'
        return
      }
      await store.registerEmail(name.value.trim(), email.value, password.value)
      mode.value = 'code'
      success.value = 'Akun dibuat. Masukkan kode akses angkatan untuk verifikasi.'
      return
    } else {
      const ok = await store.verifyAccessCode(code.value)
      if (!ok) {
        error.value = 'Kode angkatan tidak cocok. Periksa kembali.'
        return
      }
      success.value = 'Verifikasi berhasil. Fitur anggota sudah terbuka.'
      window.setTimeout(() => emit('close'), 800)
    }
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : ''
    error.value = msg.includes('auth')
      ? 'Email atau kata sandi tidak sesuai, atau email sudah terdaftar.'
      : 'Gagal memproses permintaan. Coba ulangi.'
  } finally {
    loading.value = false
  }
}

async function google() {
  error.value = ''
  loading.value = true
  try {
    await store.loginGoogle()
    if (store.user && !store.isMember) {
      mode.value = 'code'
      return
    }
    emit('close')
  } catch {
    error.value = 'Gagal masuk dengan akun Google.'
  } finally {
    loading.value = false
  }
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('close')
}
onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div
    class="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/25 backdrop-blur-md"
    role="dialog"
    aria-modal="true"
    @click.self="emit('close')"
  >
    <div class="apple-sheet w-full max-w-md p-6 sm:p-7 relative pop-in">
      <button
        type="button"
        class="absolute top-4 right-4 w-8 h-8 rounded-full grid place-items-center text-slate-mist hover:bg-black/5 hover:text-deep-slate"
        aria-label="Tutup"
        @click="emit('close')"
      >
        <X :size="17" />
      </button>

      <div class="mb-6">
        <span class="inline-grid place-items-center w-11 h-11 rounded-2xl bg-cerulean text-white mb-3.5 shadow-sm">
          <ShieldCheck :size="20" />
        </span>
        <h2 class="text-xl font-bold tracking-[-0.02em] text-deep-slate">
          {{ mode === 'login' ? 'Masuk ke NevuaHub' : mode === 'register' ? 'Daftar akun anggota' : 'Verifikasi kode angkatan' }}
        </h2>
        <p class="text-sm text-slate-mist mt-1">
          {{
            mode === 'code'
              ? 'Masukkan kode akses Angkatan 13 untuk membuka fitur anggota.'
              : 'Angkatan 13 Ma’had Babussalam'
          }}
        </p>
      </div>

      <div
        v-if="success"
        class="flex items-center gap-2 p-3 rounded-2xl bg-emerald-50 text-emerald-800 text-sm mb-4 border border-emerald-200"
      >
        <CheckCircle2 :size="16" class="shrink-0" /> {{ success }}
      </div>
      <div
        v-if="error"
        class="p-3 rounded-2xl bg-rose-50 text-rose-700 text-sm mb-4 border border-rose-200"
      >
        {{ error }}
      </div>

      <form class="space-y-3" @submit.prevent="submit">
        <label v-if="mode === 'register'" class="block">
          <span class="text-xs font-semibold text-slate-body">Nama lengkap</span>
          <div class="relative mt-1">
            <User :size="15" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-mist" />
            <input v-model="name" type="text" placeholder="Nama lengkap" class="field pl-10" />
          </div>
        </label>

        <label v-if="mode !== 'code'" class="block">
          <span class="text-xs font-semibold text-slate-body">Email</span>
          <div class="relative mt-1">
            <Mail :size="15" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-mist" />
            <input v-model="email" type="email" required placeholder="nama@email.example" class="field pl-10" />
          </div>
        </label>

        <label v-if="mode !== 'code'" class="block">
          <span class="text-xs font-semibold text-slate-body">Kata sandi</span>
          <div class="relative mt-1">
            <Lock :size="15" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-mist" />
            <input v-model="password" type="password" required minlength="6" placeholder="Minimal 6 karakter" class="field pl-10" />
          </div>
        </label>

        <label v-if="mode === 'code'" class="block">
          <span class="text-xs font-semibold text-slate-body">Kode akses angkatan</span>
          <div class="relative mt-1">
            <KeyRound :size="15" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-mist" />
            <input
              v-model="code"
              type="text"
              placeholder="Contoh: NEVUA13"
              class="field pl-10 uppercase tracking-widest"
            />
          </div>
        </label>

        <button type="submit" :disabled="loading" class="btn btn-primary w-full !py-2.5 disabled:opacity-60">
          <Loader2 v-if="loading" :size="16" class="animate-spin" />
          <span v-if="mode === 'login'">Masuk</span>
          <span v-else-if="mode === 'register'">Daftar</span>
          <span v-else>Verifikasi kode</span>
        </button>
      </form>

      <div v-if="mode !== 'code'" class="my-4 flex items-center gap-3 text-xs text-slate-mist">
        <span class="flex-1 h-px bg-black/8" /> atau <span class="flex-1 h-px bg-black/8" />
      </div>

      <button
        v-if="mode !== 'code'"
        type="button"
        :disabled="loading"
        class="btn btn-ghost w-full !py-2.5"
        @click="google"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
          <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z" />
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A11 11 0 0 0 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
        </svg>
        Lanjutkan dengan Google
      </button>

      <div class="mt-5 text-center text-sm text-slate-body">
        <template v-if="mode === 'login'">
          Belum punya akun?
          <button type="button" class="text-cerulean-deep font-semibold hover:underline" @click="mode = 'register'; error = ''; success = ''">
            Daftar
          </button>
        </template>
        <template v-else-if="mode === 'register'">
          Sudah punya akun?
          <button type="button" class="text-cerulean-deep font-semibold hover:underline" @click="mode = 'login'; error = ''; success = ''">
            Masuk
          </button>
        </template>
      </div>

      <p v-if="mode === 'code'" class="text-center text-xs text-slate-mist mt-4">
        Hubungi pengurus angkatan jika kamu belum memiliki kode akses.
      </p>
    </div>
  </div>
</template>

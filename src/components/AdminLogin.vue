<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Loader2, Lock, LogIn, Mail, ShieldAlert } from 'lucide-vue-next'
import { useNevuaStore } from '../stores/nevua'

const store = useNevuaStore()
const router = useRouter()
const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')

async function submit() {
  error.value = ''
  loading.value = true
  try {
    const ok = await store.loginAdmin(email.value, password.value)
    if (!ok) {
      error.value = 'Akun ini tidak memiliki hak akses admin.'
      await store.logout()
      return
    }
    router.push('/admin')
  } catch {
    error.value = 'Email atau kata sandi tidak sesuai.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="pt-28 pb-16 min-h-[78vh] flex items-start justify-center px-4">
    <div class="apple-sheet w-full max-w-md p-7">
      <div class="mb-6">
        <span class="inline-grid place-items-center w-11 h-11 rounded-2xl bg-deep-slate text-white mb-3.5">
          <ShieldAlert :size="20" />
        </span>
        <h1 class="text-2xl font-bold tracking-[-0.02em] text-deep-slate">Masuk Admin</h1>
        <p class="text-sm text-slate-mist mt-1">Halaman khusus pengurus Angkatan 13.</p>
      </div>

      <div v-if="error" class="p-3 rounded-2xl bg-rose-50 text-rose-700 text-sm mb-4 border border-rose-200">
        {{ error }}
      </div>

      <form class="space-y-3" @submit.prevent="submit">
        <label class="block">
          <span class="text-xs font-semibold text-slate-body">Email admin</span>
          <div class="relative mt-1">
            <Mail :size="15" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-mist" />
            <input v-model="email" type="email" required class="field pl-10" />
          </div>
        </label>
        <label class="block">
          <span class="text-xs font-semibold text-slate-body">Kata sandi</span>
          <div class="relative mt-1">
            <Lock :size="15" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-mist" />
            <input v-model="password" type="password" required class="field pl-10" />
          </div>
        </label>
        <button type="submit" :disabled="loading" class="btn btn-primary w-full !py-2.5 disabled:opacity-60">
          <Loader2 v-if="loading" :size="16" class="animate-spin" />
          <LogIn v-else :size="16" /> Masuk dashboard
        </button>
      </form>

      <p class="text-xs text-slate-mist mt-5">
        Peran admin diverifikasi lewat profil akun di basis data.
        <RouterLink to="/" class="text-cerulean-deep font-semibold hover:underline">Kembali ke beranda</RouterLink>
      </p>
    </div>
  </div>
</template>

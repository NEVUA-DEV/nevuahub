<script setup lang="ts">
import { useNevuaStore } from '../stores/nevua'

const store = useNevuaStore()
const year = new Date().getFullYear()
</script>

<template>
  <footer class="relative mt-20 pb-8 px-4">
    <div
      class="max-w-5xl mx-auto apple-glass !rounded-[20px] px-6 py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-mist"
    >
      <p>
        <span class="font-semibold text-deep-slate">NevuaHub</span> · {{ store.siteContent.footer.tagline }}
      </p>
      <p class="flex flex-wrap items-center gap-x-4 gap-y-1">
        <span>© {{ year }} {{ store.siteContent.footer.copyright }}</span>
      </p>
    </div>
  </footer>
</template>

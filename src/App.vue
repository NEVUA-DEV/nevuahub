<script setup lang="ts">
import { RouterView } from 'vue-router'
import SkyBackground from './components/SkyBackground.vue'
import Navbar from './components/Navbar.vue'
import AppFooter from './components/AppFooter.vue'
</script>

<template>
  <div class="relative min-h-screen flex flex-col">
    <SkyBackground />
    <a
      href="#konten-utama"
      class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-full focus:bg-cerulean-deep focus:text-white focus:text-sm focus:font-semibold"
    >
      Lewati ke konten utama
    </a>
    <Navbar />
    <main id="konten-utama" class="relative z-10 flex-1">
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>
    <AppFooter />
  </div>
</template>

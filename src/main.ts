import { createApp } from 'vue'
import { createPinia } from 'pinia'
import './style.css'
import App from './App.vue'
import { router } from './router'
import { useNevuaStore } from './stores/nevua'

const app = createApp(App)
app.use(createPinia())

// Mulai memuat sesi + data, lalu render. Mode demo selesai seketika;
// mode Firebase dibatasi timeout agar layar tidak kosong bila jaringan lambat.
const store = useNevuaStore()
Promise.race([store.init(), new Promise((r) => setTimeout(r, 4000))])
  .catch((e) => console.error(e))
  .finally(() => {
    // router dipasang setelah sesi login siap agar guard /admin membaca peran yang benar
    app.use(router)
    router.isReady().catch(() => {}).finally(() => app.mount('#app'))
  })

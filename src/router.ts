import { createRouter, createWebHistory } from 'vue-router'
import { useNevuaStore } from './stores/nevua'

const Home = () => import('./components/HomePage.vue')
const Yearbook = () => import('./components/YearbookSection.vue')
const MemoryVault = () => import('./components/MemoryVault.vue')
const AwardsPoll = () => import('./components/AwardsPoll.vue')
const SoundtrackPage = () => import('./components/SoundtrackPage.vue')
const WallOfMemories = () => import('./components/WallOfMemories.vue')
const StudyHub = () => import('./components/StudyHub.vue')
const LapakNevua = () => import('./components/LapakNevua.vue')
const AdminDashboard = () => import('./components/AdminDashboard.vue')
const AdminLogin = () => import('./components/AdminLogin.vue')

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: Home },
    { path: '/yearbook', name: 'yearbook', component: Yearbook },
    { path: '/galeri', name: 'galeri', component: MemoryVault },
    { path: '/awards', name: 'awards', component: AwardsPoll },
    { path: '/soundtrack', name: 'soundtrack', component: SoundtrackPage },
    { path: '/wall', name: 'wall', component: WallOfMemories },
    { path: '/arsip', name: 'arsip', component: StudyHub },
    { path: '/lapak', name: 'lapak', component: LapakNevua },
    { path: '/admin', name: 'admin', component: AdminDashboard, meta: { requiresAdmin: true } },
    { path: '/admin/login', name: 'admin-login', component: AdminLogin },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to) => {
  if (to.meta.requiresAdmin) {
    const store = useNevuaStore()
    if (!store.isAdmin) return { name: 'admin-login' }
  }
  return true
})

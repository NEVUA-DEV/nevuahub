// Lapisan layanan Firebase terpadu untuk NevuaHub.
// Bila variabel VITE_FIREBASE_* belum diisi, aplikasi berjalan di mode demo
// dengan data contoh berbahasa Indonesia (lihat src/data/demoData.ts).

import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const cfg = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

export const isFirebaseConfigured = Boolean(cfg.apiKey && cfg.projectId && cfg.appId)

let app = null
let auth = null
let db = null
export const googleProvider = new GoogleAuthProvider()

if (isFirebaseConfigured) {
  try {
    app = initializeApp(cfg)
    auth = getAuth(app)
    db = getFirestore(app)
  } catch (err) {
    console.error('Firebase gagal diinisialisasi, memakai mode demo.', err)
    app = auth = db = null
  }
}

export { app, auth, db }

/** True bila tidak ada koneksi Firebase aktif (mode demo). */
export function useDemoMode() {
  return !app || !auth || !db
}

import type { FirebaseApp } from 'firebase/app'
import type { Auth, GoogleAuthProvider } from 'firebase/auth'
import type { Firestore } from 'firebase/firestore'

export const isFirebaseConfigured: boolean
export const app: FirebaseApp | null
export const auth: Auth | null
export const db: Firestore | null
export const googleProvider: GoogleAuthProvider
export function useDemoMode(): boolean

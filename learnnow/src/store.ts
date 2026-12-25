import { create } from 'zustand'
import { persist } from 'zustand/middleware'
interface State { dark: boolean; cart: string[]; lang: string; toggleTheme: () => void; add: (id: string) => void; remove: (id: string) => void; setLang: (l: string) => void }
export const useStore = create<State>()(persist((set) => ({
  dark: window.matchMedia('(prefers-color-scheme: dark)').matches, cart: [], lang: 'en',
  toggleTheme: () => set((s) => ({ dark: !s.dark })),
  add: (id) => set((s) => ({ cart: s.cart.includes(id) ? s.cart : [...s.cart, id] })),
  remove: (id) => set((s) => ({ cart: s.cart.filter((x) => x !== id) })),
  setLang: (lang) => set({ lang }),
}), { name: 'learnnow-v2' }))

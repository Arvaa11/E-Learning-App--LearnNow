import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Course, VideoNote } from '../types';

export type Theme = 'light' | 'dark';

interface AppState {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  language: string;
  setLanguage: (lang: string) => void;
  cart: Course[];
  addToCart: (course: Course) => void;
  removeFromCart: (courseId: string) => void;
  notes: VideoNote[];
  addNote: (videoId: string, timestamp: number, content: string) => void;
  updateNote: (id: string, content: string) => void;
  deleteNote: (id: string) => void;
}

const getSystemTheme = (): Theme =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      theme: getSystemTheme(),
      toggleTheme: () =>
        set((state) => {
          const next: Theme = state.theme === 'dark' ? 'light' : 'dark';
          document.documentElement.classList.toggle('dark', next === 'dark');
          return { theme: next };
        }),
      setTheme: (theme) => {
        document.documentElement.classList.toggle('dark', theme === 'dark');
        set({ theme });
      },
      language: 'EN',
      setLanguage: (language) => set({ language }),
      cart: [],
      addToCart: (course) =>
        set((state) => ({
          cart: state.cart.some((c) => c.id === course.id)
            ? state.cart
            : [...state.cart, course],
        })),
      removeFromCart: (courseId) =>
        set((state) => ({
          cart: state.cart.filter((c) => c.id !== courseId),
        })),
      notes: [],
      addNote: (videoId, timestamp, content) =>
        set((state) => ({
          notes: [
            ...state.notes,
            {
              id: crypto.randomUUID(),
              videoId,
              timestamp,
              content,
              createdAt: new Date().toISOString(),
            },
          ].sort((a, b) => a.timestamp - b.timestamp),
        })),
      updateNote: (id, content) =>
        set((state) => ({
          notes: state.notes.map((n) => (n.id === id ? { ...n, content } : n)),
        })),
      deleteNote: (id) =>
        set((state) => ({
          notes: state.notes.filter((n) => n.id !== id),
        })),
    }),
    { name: 'learnforge-super-app-storage' }
  )
);

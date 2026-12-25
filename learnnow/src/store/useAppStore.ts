import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Course, VideoNote } from '../types';

export type Theme = 'light' | 'dark';

export interface QuizAttemptRecord {
  scorePct: number;
  correct: number;
  wrong: number;
  skipped: number;
  total: number;
  passed: boolean;
  timedOut: boolean;
  submittedAt: string;
}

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
  clearNotesForVideo: (videoId: string) => void;

  // Per-course lecture completion & quiz gating
  completedLecturesByCourse: Record<string, string[]>;
  passedQuizzesByCourse: Record<string, string[]>;
  quizAttemptsByCourse: Record<string, Record<string, QuizAttemptRecord>>;
  toggleLectureCompleted: (courseId: string, lectureId: string) => void;
  setLectureCompleted: (courseId: string, lectureId: string, completed: boolean) => void;
  recordQuizAttempt: (
    courseId: string,
    lectureId: string,
    attempt: QuizAttemptRecord
  ) => void;
  resetLectureQuiz: (courseId: string, lectureId: string) => void;
  resetCourseProgress: (courseId: string) => void;
}

const getSystemTheme = (): Theme =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';

const createNoteId = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `note-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
};

const toggleIdInList = (list: string[] | undefined, id: string): string[] => {
  const current = list ?? [];
  return current.includes(id)
    ? current.filter((item) => item !== id)
    : [...current, id];
};

const addIdToList = (list: string[] | undefined, id: string): string[] => {
  const current = list ?? [];
  return current.includes(id) ? current : [...current, id];
};

const removeIdFromList = (list: string[] | undefined, id: string): string[] =>
  (list ?? []).filter((item) => item !== id);

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      theme: getSystemTheme(),
      toggleTheme: () =>
        set((state) => {
          const next: Theme = state.theme === 'dark' ? 'light' : 'dark';
          if (typeof document !== 'undefined') {
            document.documentElement.classList.toggle('dark', next === 'dark');
          }
          return { theme: next };
        }),
      setTheme: (theme) => {
        if (typeof document !== 'undefined') {
          document.documentElement.classList.toggle('dark', theme === 'dark');
        }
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
        set((state) => {
          const trimmed = content.trim();
          if (!trimmed) return state;
          const safeTimestamp = Math.max(0, Math.floor(timestamp));
          return {
            notes: [
              ...state.notes,
              {
                id: createNoteId(),
                videoId,
                timestamp: safeTimestamp,
                content: trimmed,
                createdAt: new Date().toISOString(),
              },
            ].sort((a, b) => a.timestamp - b.timestamp),
          };
        }),
      updateNote: (id, content) =>
        set((state) => {
          const trimmed = content.trim();
          if (!trimmed) return state;
          return {
            notes: state.notes.map((n) =>
              n.id === id ? { ...n, content: trimmed } : n
            ),
          };
        }),
      deleteNote: (id) =>
        set((state) => ({
          notes: state.notes.filter((n) => n.id !== id),
        })),
      clearNotesForVideo: (videoId) =>
        set((state) => ({
          notes: state.notes.filter((n) => n.videoId !== videoId),
        })),

      completedLecturesByCourse: {},
      passedQuizzesByCourse: {},
      quizAttemptsByCourse: {},

      toggleLectureCompleted: (courseId, lectureId) =>
        set((state) => ({
          completedLecturesByCourse: {
            ...state.completedLecturesByCourse,
            [courseId]: toggleIdInList(
              state.completedLecturesByCourse[courseId],
              lectureId
            ),
          },
        })),

      setLectureCompleted: (courseId, lectureId, completed) =>
        set((state) => ({
          completedLecturesByCourse: {
            ...state.completedLecturesByCourse,
            [courseId]: completed
              ? addIdToList(state.completedLecturesByCourse[courseId], lectureId)
              : removeIdFromList(state.completedLecturesByCourse[courseId], lectureId),
          },
        })),

      recordQuizAttempt: (courseId, lectureId, attempt) =>
        set((state) => {
          const courseAttempts = state.quizAttemptsByCourse[courseId] ?? {};
          return {
            quizAttemptsByCourse: {
              ...state.quizAttemptsByCourse,
              [courseId]: {
                ...courseAttempts,
                [lectureId]: attempt,
              },
            },
            passedQuizzesByCourse: {
              ...state.passedQuizzesByCourse,
              [courseId]: attempt.passed
                ? addIdToList(state.passedQuizzesByCourse[courseId], lectureId)
                : removeIdFromList(state.passedQuizzesByCourse[courseId], lectureId),
            },
          };
        }),

      resetLectureQuiz: (courseId, lectureId) =>
        set((state) => {
          const courseAttempts = { ...(state.quizAttemptsByCourse[courseId] ?? {}) };
          delete courseAttempts[lectureId];
          return {
            quizAttemptsByCourse: {
              ...state.quizAttemptsByCourse,
              [courseId]: courseAttempts,
            },
            passedQuizzesByCourse: {
              ...state.passedQuizzesByCourse,
              [courseId]: removeIdFromList(
                state.passedQuizzesByCourse[courseId],
                lectureId
              ),
            },
          };
        }),

      resetCourseProgress: (courseId) =>
        set((state) => {
          const nextCompleted = { ...state.completedLecturesByCourse };
          const nextPassed = { ...state.passedQuizzesByCourse };
          const nextAttempts = { ...state.quizAttemptsByCourse };
          delete nextCompleted[courseId];
          delete nextPassed[courseId];
          delete nextAttempts[courseId];
          return {
            completedLecturesByCourse: nextCompleted,
            passedQuizzesByCourse: nextPassed,
            quizAttemptsByCourse: nextAttempts,
          };
        }),
    }),
    {
      name: 'learnforge-super-app-storage',
      version: 2,
    }
  )
);
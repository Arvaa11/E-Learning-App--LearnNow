import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Edit2,
  Eye,
  FileText,
  Lock,
  Maximize,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer,
  Trash2,
  Unlock,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react';
import { MOCK_COURSES } from '../api/coursesApi';
import type { Course } from '../types';

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
}

interface LectureItem {
  id: string;
  week: number;
  weekTitle: string;
  weekTotalTime: string;
  day: string;
  topic: string;
  duration: string;
  description: string;
  videoUrl: string;
  quiz: QuizQuestion[];
}

interface QuizResultSummary {
  correct: number;
  wrong: number;
  skipped: number;
  total: number;
  scorePct: number;
  passed: boolean;
  timedOut: boolean;
}

interface LectureNote {
  id: string;
  lectureId: string;
  timestamp: number;
  content: string;
  updatedAt: number;
}

const PASS_THRESHOLD_PCT = 70;
const QUIZ_DURATION_SECONDS = 60;

const SAMPLE_VIDEOS = [
  'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
];

const formatTime = (sec: number): string => {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
};

function parseTimeToSeconds(label: string): number | null {
  const cleaned = label.trim();
  if (!cleaned) return null;
  const parts = cleaned.split(':').map((p) => Number(p));
  if (parts.some((n) => !Number.isFinite(n) || n < 0)) return null;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return null;
}

function buildLectureQuiz(lectureId: string, topic: string, weekTitle: string): QuizQuestion[] {
  return [
    {
      id: `${lectureId}-q1`,
      question: `What is the primary focus of "${topic}"?`,
      options: [
        `Applying core patterns and edge cases from ${topic}`,
        'Skipping verification and ignoring module context',
        'Replacing course structure with unrelated media',
        'Avoiding practice exercises altogether',
      ],
      correctIndex: 0,
    },
    {
      id: `${lectureId}-q2`,
      question: `Before advancing past ${weekTitle}, what should you confirm?`,
      options: [
        'Only opening the video player for 1 second',
        'Completing the lecture check and passing this quiz',
        'Deleting your timestamped notes',
        'Refreshing the page without submitting',
      ],
      correctIndex: 1,
    },
    {
      id: `${lectureId}-q3`,
      question: 'What happens if the quiz countdown timer reaches 0:00?',
      options: [
        'Your answers are discarded and the course resets',
        'The quiz auto-submits and calculates your score',
        'You are locked out of the course permanently',
        'All unanswered questions are marked correct',
      ],
      correctIndex: 1,
    },
  ];
}

function buildLectures(course: Course): LectureItem[] {
  const items: LectureItem[] = [];
  course.curriculum.forEach((week, wIdx) => {
    week.days.forEach((d, dIdx) => {
      const id = `w${week.week}-d${dIdx + 1}`;
      items.push({
        id,
        week: week.week,
        weekTitle: week.title,
        weekTotalTime: week.totalTime,
        day: d.day,
        topic: d.topic,
        duration: d.duration,
        description: `${d.topic} — part of ${course.title} (${week.title}). Review the core patterns, inspect edge cases, and record key takeaways before marking this lecture complete.`,
        videoUrl: SAMPLE_VIDEOS[(wIdx + dIdx) % SAMPLE_VIDEOS.length],
        quiz: buildLectureQuiz(id, d.topic, week.title),
      });
    });
  });
  return items;
}

function readStringArrayStorage(key: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function readNotesStorage(key: string): LectureNote[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as LectureNote[]) : [];
  } catch {
    return [];
  }
}

export const CourseLearnPage: React.FC = () => {
  const { lessonId, videoId } = useParams();
  const activeParamId = lessonId ?? videoId ?? 'w1-d1';
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const courseIdParam = searchParams.get('course');
  const course = useMemo(
    () => MOCK_COURSES.find((c) => c.id === courseIdParam) ?? MOCK_COURSES[0],
    [courseIdParam]
  );

  const lectures = useMemo(() => buildLectures(course), [course]);

  // Completion & passed-quiz state (localStorage per course)
  const [completedIds, setCompletedIds] = useState<string[]>(() =>
    readStringArrayStorage(`learnnow_completed_${course.id}`)
  );
  const [passedQuizIds, setPassedQuizIds] = useState<string[]>(() =>
    readStringArrayStorage(`learnnow_quiz_passed_${course.id}`)
  );

  const [unlockAll, setUnlockAll] = useState(false);
  const [contentFilter, setContentFilter] = useState<'all' | 'uncompleted'>('all');
  const [openWeeks, setOpenWeeks] = useState<Record<number, boolean>>({ 1: true });
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [mobileNotesOpen, setMobileNotesOpen] = useState(false);

  // Interactive Glass Quiz Modal state
  const [isQuizModalOpen, setIsQuizModalOpen] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizTimeLeft, setQuizTimeLeft] = useState(QUIZ_DURATION_SECONDS);
  const [quizResult, setQuizResult] = useState<QuizResultSummary | null>(null);
  const [showReview, setShowReview] = useState(false);

  // LocalStorage-backed notes per course
  const notesStorageKey = `learnnow_notes_${course.id}`;
  const [lectureNotes, setLectureNotes] = useState<LectureNote[]>(() =>
    readNotesStorage(notesStorageKey)
  );
  const [noteInput, setNoteInput] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTimestamp, setEditingTimestamp] = useState<number>(0);

  useEffect(() => {
    setCompletedIds(readStringArrayStorage(`learnnow_completed_${course.id}`));
    setPassedQuizIds(readStringArrayStorage(`learnnow_quiz_passed_${course.id}`));
    setLectureNotes(readNotesStorage(`learnnow_notes_${course.id}`));
    setIsQuizModalOpen(false);
    setQuizResult(null);
    setShowReview(false);
    setEditingId(null);
    setNoteInput('');
    setMobileSidebarOpen(false);
    setMobileNotesOpen(false);
  }, [course.id]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(
      `learnnow_completed_${course.id}`,
      JSON.stringify(completedIds)
    );
  }, [course.id, completedIds]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(
      `learnnow_quiz_passed_${course.id}`,
      JSON.stringify(passedQuizIds)
    );
  }, [course.id, passedQuizIds]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(notesStorageKey, JSON.stringify(lectureNotes));
    } catch {
      // Ignore storage quota errors
    }
  }, [notesStorageKey, lectureNotes]);

  const activeIndex = useMemo(() => {
    if (!lectures.length) return 0;
    const found = lectures.findIndex((l) => l.id === activeParamId);
    return found >= 0 ? found : 0;
  }, [lectures, activeParamId]);

  const currentLecture = lectures[activeIndex];

  useEffect(() => {
    if (!currentLecture) return;
    setOpenWeeks((prev) => ({ ...prev, [currentLecture.week]: true }));
    setIsQuizModalOpen(false);
    setQuizResult(null);
    setShowReview(false);
    setQuizAnswers({});
    setQuizTimeLeft(QUIZ_DURATION_SECONDS);
    setEditingId(null);
    setNoteInput('');
    setMobileSidebarOpen(false);
  }, [currentLecture?.id]);

  const isLectureCompletedAndPassed = useCallback(
    (lectureId: string): boolean =>
      completedIds.includes(lectureId) && passedQuizIds.includes(lectureId),
    [completedIds, passedQuizIds]
  );

  const isLectureUnlocked = useCallback(
    (index: number): boolean => {
      if (unlockAll || index === 0) return true;
      const prevId = lectures[index - 1]?.id;
      return prevId ? isLectureCompletedAndPassed(prevId) : true;
    },
    [unlockAll, lectures, isLectureCompletedAndPassed]
  );

  const isCurrentCompleted = currentLecture
    ? completedIds.includes(currentLecture.id)
    : false;
  const isCurrentQuizPassed = currentLecture
    ? passedQuizIds.includes(currentLecture.id)
    : false;

  const canGoPrev = activeIndex > 0;
  const hasNextLecture = activeIndex < lectures.length - 1;
  const canClickNext = isCurrentCompleted && (hasNextLecture || !isCurrentQuizPassed);

  const goToIndex = (index: number) => {
    const target = lectures[index];
    if (!target || !isLectureUnlocked(index)) return;
    navigate(`/learn/${target.id}?course=${encodeURIComponent(course.id)}`);
  };

  const handleToggleCompleted = () => {
    if (!currentLecture) return;
    setCompletedIds((prev) =>
      prev.includes(currentLecture.id)
        ? prev.filter((id) => id !== currentLecture.id)
        : [...prev, currentLecture.id]
    );
  };

  const openQuizModal = () => {
    setQuizAnswers({});
    setQuizResult(null);
    setShowReview(false);
    setQuizTimeLeft(QUIZ_DURATION_SECONDS);
    setIsQuizModalOpen(true);
  };

  const handleNextClick = () => {
    if (!currentLecture || !isCurrentCompleted) return;
    if (!isCurrentQuizPassed) {
      openQuizModal();
      return;
    }
    if (hasNextLecture) {
      navigate(
        `/learn/${lectures[activeIndex + 1].id}?course=${encodeURIComponent(course.id)}`
      );
    }
  };

  const submitQuiz = useCallback(
    (timedOut = false) => {
      if (!currentLecture) return;
      let correct = 0;
      let wrong = 0;
      let skipped = 0;

      for (const q of currentLecture.quiz) {
        const chosen = quizAnswers[q.id];
        if (chosen === undefined) {
          skipped += 1;
        } else if (chosen === q.correctIndex) {
          correct += 1;
        } else {
          wrong += 1;
        }
      }

      const total = currentLecture.quiz.length;
      const scorePct = total > 0 ? Math.round((correct / total) * 100) : 0;
      const passed = scorePct >= PASS_THRESHOLD_PCT;

      setQuizResult({ correct, wrong, skipped, total, scorePct, passed, timedOut });

      if (passed) {
        setPassedQuizIds((prev) =>
          prev.includes(currentLecture.id) ? prev : [...prev, currentLecture.id]
        );
      } else {
        setPassedQuizIds((prev) => prev.filter((id) => id !== currentLecture.id));
      }
    },
    [currentLecture, quizAnswers]
  );

  // Countdown timer with auto-submit
  useEffect(() => {
    if (!isQuizModalOpen || quizResult) return;

    const timerId = window.setInterval(() => {
      setQuizTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timerId);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [isQuizModalOpen, quizResult]);

  useEffect(() => {
    if (isQuizModalOpen && !quizResult && quizTimeLeft === 0) {
      submitQuiz(true);
    }
  }, [isQuizModalOpen, quizResult, quizTimeLeft, submitQuiz]);

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    if (quizResult) return;
    setQuizAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleRetakeQuiz = () => {
    setQuizAnswers({});
    setQuizResult(null);
    setShowReview(false);
    setQuizTimeLeft(QUIZ_DURATION_SECONDS);
  };

  const handleContinueAfterPass = () => {
    setIsQuizModalOpen(false);
    if (hasNextLecture) {
      navigate(
        `/learn/${lectures[activeIndex + 1].id}?course=${encodeURIComponent(course.id)}`
      );
    }
  };

  // Video player state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    const v = videoRef.current;
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    if (v) {
      v.pause();
      v.currentTime = 0;
      v.volume = volume;
      v.playbackRate = speed;
    }
  }, [currentLecture?.id]);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setIsPlaying(true);
    } else {
      v.pause();
      setIsPlaying(false);
    }
  }, []);

  const seekTo = useCallback((time: number) => {
    const v = videoRef.current;
    if (!v) return;
    const clamped = Math.max(0, time);
    const maxDur = Number.isFinite(v.duration) ? v.duration : clamped;
    v.currentTime = Math.min(clamped, maxDur);
    setCurrentTime(v.currentTime);
  }, []);

  const handleSpeedChange = (nextSpeed: number) => {
    setSpeed(nextSpeed);
    if (videoRef.current) videoRef.current.playbackRate = nextSpeed;
  };

  const handleFullscreen = () => {
    if (!document.fullscreenElement) containerRef.current?.requestFullscreen?.();
    else document.exitFullscreen?.();
  };

  // Notes for current lecture (sorted by timestamp)
  const videoNotes = useMemo(
    () =>
      lectureNotes
        .filter((n) => n.lectureId === currentLecture?.id)
        .sort((a, b) => a.timestamp - b.timestamp),
    [lectureNotes, currentLecture?.id]
  );

  const handleSaveNote = () => {
    if (!currentLecture || !noteInput.trim()) return;
    const trimmed = noteInput.trim();

    if (editingId) {
      setLectureNotes((prev) =>
        prev.map((n) =>
          n.id === editingId
            ? { ...n, content: trimmed, updatedAt: Date.now() }
            : n
        )
      );
      setEditingId(null);
    } else {
      const newNote: LectureNote = {
        id: `${currentLecture.id}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        lectureId: currentLecture.id,
        timestamp: Math.floor(currentTime),
        content: trimmed,
        updatedAt: Date.now(),
      };
      setLectureNotes((prev) => [newNote, ...prev]);
    }

    setNoteInput('');
  };

  const handleStartEditNote = (note: LectureNote) => {
    setEditingId(note.id);
    setEditingTimestamp(note.timestamp);
    setNoteInput(note.content);
    setMobileNotesOpen(true);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setNoteInput('');
  };

  const handleDeleteNote = (id: string) => {
    setLectureNotes((prev) => prev.filter((n) => n.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setNoteInput('');
    }
  };

  const handleExportNotesMarkdown = () => {
    if (!currentLecture || videoNotes.length === 0) return;

    const grouped = new Map<string, LectureNote[]>();
    for (const note of videoNotes) {
      const label = formatTime(note.timestamp);
      const bucket = grouped.get(label) ?? [];
      bucket.push(note);
      grouped.set(label, bucket);
    }

    const sortedEntries = Array.from(grouped.entries()).sort(([a], [b]) => {
      const secA = parseTimeToSeconds(a) ?? 0;
      const secB = parseTimeToSeconds(b) ?? 0;
      return secA - secB;
    });

    const lines: string[] = [
      `# ${course.title} — Lecture Notes`,
      `**Module ${currentLecture.week} • ${currentLecture.day}:** ${currentLecture.topic}`,
      '',
    ];

    for (const [timestamp, group] of sortedEntries) {
      lines.push(`## [${timestamp}]`);
      for (const note of group) {
        lines.push(`- ${note.content}`);
      }
      lines.push('');
    }

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${course.id}-${currentLecture.id}-notes.md`.toLowerCase();
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const groupedWeeks = useMemo(() => {
    const map = new Map<
      number,
      { week: number; title: string; totalTime: string; items: { lecture: LectureItem; index: number }[] }
    >();
    lectures.forEach((lecture, index) => {
      if (contentFilter === 'uncompleted' && isLectureCompletedAndPassed(lecture.id)) {
        return;
      }
      const existing = map.get(lecture.week);
      if (existing) {
        existing.items.push({ lecture, index });
      } else {
        map.set(lecture.week, {
          week: lecture.week,
          title: lecture.weekTitle,
          totalTime: lecture.weekTotalTime,
          items: [{ lecture, index }],
        });
      }
    });
    return Array.from(map.values());
  }, [lectures, contentFilter, isLectureCompletedAndPassed]);

  const completedCount = lectures.filter((l) =>
    isLectureCompletedAndPassed(l.id)
  ).length;
  const uncompletedCount = lectures.length - completedCount;
  const progressPct = lectures.length
    ? Math.round((completedCount / lectures.length) * 100)
    : 0;

  if (!currentLecture) return null;

  const renderSidebarContent = () => (
    <>
      <div className="p-4 border-b border-slate-200 dark:border-[#183a59] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-400">
            Course Content
          </h2>
          <div
            role="group"
            aria-label="Filter course content"
            className="inline-flex border border-slate-300 dark:border-[#183a59] bg-slate-50 dark:bg-[#071a2b]"
          >
            <button
              type="button"
              onClick={() => setContentFilter('all')}
              aria-pressed={contentFilter === 'all'}
              className={`px-2.5 py-1 rounded-none text-[11px] font-bold transition ${
                contentFilter === 'all'
                  ? 'bg-[#062c22] text-emerald-200 dark:bg-emerald-500 dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#0c243b]'
              }`}
            >
              All ({lectures.length})
            </button>
            <button
              type="button"
              onClick={() => setContentFilter('uncompleted')}
              aria-pressed={contentFilter === 'uncompleted'}
              className={`px-2.5 py-1 rounded-none text-[11px] font-bold transition ${
                contentFilter === 'uncompleted'
                  ? 'bg-[#062c22] text-emerald-200 dark:bg-emerald-500 dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#0c243b]'
              }`}
            >
              Remaining ({uncompletedCount})
            </button>
          </div>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Mark each lecture complete, then click Next to take the quiz ({PASS_THRESHOLD_PCT}%+ to pass).
        </p>
      </div>

      {groupedWeeks.length === 0 ? (
        <div className="p-6 text-center space-y-2.5">
          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            All lectures and quizzes in this course are completed.
          </p>
          <button
            type="button"
            onClick={() => setContentFilter('all')}
            className="px-3 py-1.5 rounded-none border border-emerald-600/40 text-[11px] font-bold text-emerald-800 dark:text-emerald-200 hover:bg-emerald-50 dark:hover:bg-[#071a2b]"
          >
            Show all modules
          </button>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 dark:divide-[#183a59]">
          {groupedWeeks.map((group) => {
            const isOpen = !!openWeeks[group.week];
            return (
              <div key={group.week}>
                <button
                  type="button"
                  onClick={() =>
                    setOpenWeeks((prev) => ({ ...prev, [group.week]: !prev[group.week] }))
                  }
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-2 text-left bg-slate-50/80 dark:bg-[#071a2b] hover:bg-emerald-50/60 dark:hover:bg-[#0c243b] transition"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      Module {group.week} • {group.totalTime}
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {group.title}
                    </div>
                  </div>
                  <ChevronDown
                    size={16}
                    className={`shrink-0 text-slate-500 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="divide-y divide-slate-100 dark:divide-[#183a59]/60">
                    {group.items.map(({ lecture, index }) => {
                      const unlocked = isLectureUnlocked(index);
                      const done = isLectureCompletedAndPassed(lecture.id);
                      const active = lecture.id === currentLecture.id;

                      return (
                        <button
                          type="button"
                          key={lecture.id}
                          disabled={!unlocked}
                          onClick={() => goToIndex(index)}
                          className={`w-full px-4 py-3 text-left flex items-start gap-3 transition ${
                            active
                              ? 'bg-emerald-50 dark:bg-emerald-500/15 border-l-4 border-l-emerald-600'
                              : unlocked
                              ? 'hover:bg-slate-50 dark:hover:bg-[#071a2b]/70'
                              : 'opacity-60 cursor-not-allowed bg-slate-50/50 dark:bg-[#071a2b]/40'
                          }`}
                        >
                          <span className="mt-0.5 shrink-0">
                            {done ? (
                              <CheckCircle2
                                size={16}
                                className="text-emerald-600 dark:text-emerald-400"
                              />
                            ) : unlocked ? (
                              <Play size={15} className="text-slate-600 dark:text-slate-300" />
                            ) : (
                              <Lock size={15} className="text-slate-400 dark:text-slate-500" />
                            )}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                              <span>{lecture.day}</span>
                              <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 shrink-0">
                                <Clock size={11} /> {lecture.duration}
                              </span>
                            </div>
                            <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug mt-0.5">
                              {lecture.topic}
                            </p>
                            <span
                              className={`inline-flex items-center gap-1 mt-1 text-[10px] font-bold uppercase tracking-wider ${
                                done
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : unlocked
                                  ? 'text-amber-700 dark:text-amber-300'
                                  : 'text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              {done ? (
                                <>
                                  <CheckCircle2 size={11} /> Completed &amp; Passed
                                </>
                              ) : unlocked ? (
                                <>
                                  <Unlock size={11} /> Unlocked
                                </>
                              ) : (
                                <>
                                  <Lock size={11} /> Locked
                                </>
                              )}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </>
  );

  const renderNotesContent = () => (
    <>
      <div className="p-4 border-b border-slate-200 dark:border-[#183a59] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <FileText size={16} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-400 truncate">
              Lecture Notes
            </h2>
          </div>
          <button
            type="button"
            onClick={handleExportNotesMarkdown}
            disabled={videoNotes.length === 0}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-none border border-slate-300 dark:border-[#183a59] text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#071a2b] disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
          >
            <Download size={12} /> .md
          </button>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>
              {editingId
                ? `Editing note at ${formatTime(editingTimestamp)}`
                : `Timestamp: ${formatTime(currentTime)}`}
            </span>
            {editingId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="text-emerald-700 dark:text-emerald-400 font-semibold hover:underline"
              >
                Cancel
              </button>
            )}
          </div>
          <textarea
            rows={3}
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            placeholder="Capture a takeaway at the current video timestamp..."
            className="w-full px-3 py-2 rounded-none text-xs sm:text-sm bg-slate-50 dark:bg-[#071a2b] border border-slate-300 dark:border-[#183a59] focus:outline-none focus:ring-2 focus:ring-emerald-600 resize-y"
          />
          <button
            type="button"
            onClick={handleSaveNote}
            disabled={!noteInput.trim()}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-none bg-[#062c22] hover:bg-emerald-800 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 text-xs font-bold transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {editingId ? <Check size={14} /> : <Plus size={14} />}
            {editingId ? 'Update Note' : 'Save Timestamped Note'}
          </button>
        </div>
      </div>

      <div className="divide-y divide-slate-200 dark:divide-[#183a59]">
        {videoNotes.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
            No notes for this lecture yet. Add one above and jump back to any timestamp.
          </div>
        ) : (
          videoNotes.map((note) => (
            <div key={note.id} className="p-4 space-y-2 hover:bg-slate-50/70 dark:hover:bg-[#071a2b]/60">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => seekTo(note.timestamp)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-none bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 text-[11px] font-bold tabular-nums hover:bg-emerald-100 dark:hover:bg-emerald-500/25 transition"
                >
                  <Clock size={11} /> {formatTime(note.timestamp)}
                </button>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleStartEditNote(note)}
                    aria-label="Edit note"
                    className="p-1 text-slate-500 hover:text-emerald-700 dark:hover:text-emerald-400"
                  >
                    <Edit2 size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteNote(note.id)}
                    aria-label="Delete note"
                    className="p-1 text-slate-500 hover:text-red-600 dark:hover:text-red-400"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap break-words">
                {note.content}
              </p>
            </div>
          ))
        )}
      </div>
    </>
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-slate-50 dark:bg-[#071a2b] text-slate-900 dark:text-white overflow-x-clip"
    >
      {/* Top Learning Bar */}
      <header className="sticky top-0 z-30 bg-[#062c22] dark:bg-[#071a2b] text-white border-b border-emerald-800/60 dark:border-[#183a59] px-3 sm:px-6 py-2.5 sm:py-3">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-2.5 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <Link
              to={`/courses/${course.id}`}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-none bg-emerald-900/80 dark:bg-[#0c243b] border border-emerald-600/40 dark:border-[#183a59] text-xs font-bold text-emerald-200 hover:bg-emerald-800 transition shrink-0"
            >
              <ArrowLeft size={14} />
              <span className="hidden sm:inline">Course Details</span>
              <span className="sm:hidden">Back</span>
            </Link>
            <div className="min-w-0">
              <p className="hidden sm:block text-[11px] uppercase tracking-wider text-emerald-300 font-semibold truncate">
                {course.category} • {course.instructor}
              </p>
              <h1 className="text-xs sm:text-base font-bold truncate">{course.title}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <div className="text-right">
              <div className="text-[11px] sm:text-xs font-bold text-emerald-200 tabular-nums">
                {completedCount}/{lectures.length} ({progressPct}%)
              </div>
              <div className="w-24 sm:w-36 h-1.5 sm:h-2 bg-emerald-950 dark:bg-[#0c243b] border border-emerald-700/40 dark:border-[#183a59] mt-1">
                <div
                  className="h-full bg-emerald-400 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => setUnlockAll((v) => !v)}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-none border border-emerald-500/40 bg-emerald-900/60 dark:bg-[#0c243b] text-xs font-semibold text-emerald-200 hover:bg-emerald-800 transition"
            >
              {unlockAll ? <Unlock size={13} /> : <Lock size={13} />}
              <span className="hidden md:inline">
                {unlockAll ? 'Unlocked All' : 'Sequential Lock'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Triggers */}
      <div className="lg:hidden sticky top-[57px] sm:top-[61px] z-20 bg-white/95 dark:bg-[#0c243b]/95 backdrop-blur border-b border-slate-200 dark:border-[#183a59] px-3 py-2 flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setMobileSidebarOpen((v) => !v);
            setMobileNotesOpen(false);
          }}
          aria-expanded={mobileSidebarOpen}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-none border border-slate-300 dark:border-[#183a59] bg-slate-50 dark:bg-[#071a2b] text-xs font-bold"
        >
          <Clock size={14} className="text-emerald-600 dark:text-emerald-400" />
          Syllabus ({completedCount}/{lectures.length})
        </button>
        <button
          type="button"
          onClick={() => {
            setMobileNotesOpen((v) => !v);
            setMobileSidebarOpen(false);
          }}
          aria-expanded={mobileNotesOpen}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-none border border-slate-300 dark:border-[#183a59] bg-slate-50 dark:bg-[#071a2b] text-xs font-bold"
        >
          <FileText size={14} className="text-emerald-600 dark:text-emerald-400" />
          Notes ({videoNotes.length})
        </button>
      </div>

      {/* Collapsible Mobile Syllabus Drawer */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden overflow-hidden bg-white dark:bg-[#0c243b] border-b border-slate-200 dark:border-[#183a59] max-h-[65vh] overflow-y-auto"
          >
            {renderSidebarContent()}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Collapsible Mobile Notes Drawer */}
      <AnimatePresence>
        {mobileNotesOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden overflow-hidden bg-white dark:bg-[#0c243b] border-b border-slate-200 dark:border-[#183a59] max-h-[70vh] overflow-y-auto"
          >
            {renderNotesContent()}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3-Column Workspace */}
      <main className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-start">
        {/* LEFT: Course Content (Desktop) */}
        <aside className="hidden lg:block lg:col-span-3 w-full bg-white dark:bg-[#0c243b] border-r border-slate-200 dark:border-[#183a59] sticky top-[61px] max-h-[calc(100vh-61px)] overflow-y-auto">
          {renderSidebarContent()}
        </aside>

        {/* CENTER: Video Player, Description, Mark Completed & Prev/Next */}
        <section className="lg:col-span-6 w-full min-w-0 p-3 sm:p-6 space-y-4 sm:space-y-5 bg-slate-50 dark:bg-[#071a2b]">
          <div
            ref={containerRef}
            className="rounded-none overflow-hidden bg-black border border-slate-800 dark:border-[#183a59] shadow-xl"
          >
            <video
              ref={videoRef}
              src={currentLecture.videoUrl}
              poster={course.image}
              className="w-full aspect-video object-cover cursor-pointer"
              onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
              onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onClick={togglePlay}
            />
            <div className="bg-[#071a2b] text-white px-3 sm:px-4 py-2.5 sm:py-3 space-y-2 border-t border-[#183a59]">
              <input
                type="range"
                min={0}
                max={duration || 100}
                step={0.1}
                value={currentTime}
                onChange={(e) => seekTo(Number(e.target.value))}
                aria-label="Seek video timeline"
                className="w-full accent-emerald-500 cursor-pointer"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 text-sm">
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? 'Pause video' : 'Play video'}
                    className="hover:text-emerald-400 transition shrink-0"
                  >
                    {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                  </button>
                  <span className="tabular-nums text-[11px] sm:text-xs text-slate-300 shrink-0">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>
                  <div className="hidden sm:flex items-center gap-1.5">
                    {volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={volume}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setVolume(val);
                        if (videoRef.current) videoRef.current.volume = val;
                      }}
                      aria-label="Volume"
                      className="w-20 accent-emerald-500 cursor-pointer"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                  <select
                    value={speed}
                    onChange={(e) => handleSpeedChange(Number(e.target.value))}
                    aria-label="Playback speed"
                    className="bg-[#0c243b] border border-[#183a59] rounded-none px-2 py-1 text-xs"
                  >
                    {[0.5, 0.75, 1, 1.25, 1.5, 2].map((s) => (
                      <option key={s} value={s}>
                        {s}x
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleFullscreen}
                    aria-label="Toggle fullscreen"
                    className="hover:text-emerald-400 transition"
                  >
                    <Maximize size={17} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Lecture Details & Actions */}
          <div className="bg-white dark:bg-[#0c243b] border border-slate-200 dark:border-[#183a59] p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              <span>
                Module {currentLecture.week} • {currentLecture.day} • {currentLecture.duration}
              </span>
              <span
                className={`px-2.5 py-1 rounded-none uppercase tracking-wider text-[10px] ${
                  isCurrentQuizPassed
                    ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300'
                }`}
              >
                {isCurrentQuizPassed ? 'Quiz Passed' : `Quiz Required (${PASS_THRESHOLD_PCT}%+)`}
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
              {currentLecture.topic}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {currentLecture.description}
            </p>

            <div className="pt-3 border-t border-slate-200 dark:border-[#183a59] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleToggleCompleted}
                className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-none text-xs sm:text-sm font-bold border transition ${
                  isCurrentCompleted
                    ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                    : 'bg-white dark:bg-[#071a2b] text-slate-800 dark:text-slate-200 border-slate-300 dark:border-[#183a59] hover:border-emerald-500'
                }`}
              >
                <CheckCircle2 size={16} />
                {isCurrentCompleted ? 'Completed' : 'Mark as Completed'}
              </button>

              <div className="grid grid-cols-2 sm:flex items-center gap-2">
                <button
                  type="button"
                  disabled={!canGoPrev}
                  onClick={() => goToIndex(activeIndex - 1)}
                  className="inline-flex items-center justify-center gap-1 px-3.5 py-2.5 rounded-none border border-slate-300 dark:border-[#183a59] text-xs sm:text-sm font-bold hover:bg-slate-100 dark:hover:bg-[#071a2b] disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft size={16} /> Prev
                </button>
                <button
                  type="button"
                  disabled={!canClickNext}
                  onClick={handleNextClick}
                  className="inline-flex items-center justify-center gap-1 px-4 py-2.5 rounded-none bg-[#062c22] hover:bg-emerald-800 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 text-xs sm:text-sm font-bold transition disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {isCurrentQuizPassed ? 'Next' : 'Quiz & Next'} <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT: Lecture Notes (Desktop) */}
        <aside className="hidden lg:block lg:col-span-3 w-full bg-white dark:bg-[#0c243b] border-l border-slate-200 dark:border-[#183a59] sticky top-[61px] max-h-[calc(100vh-61px)] overflow-y-auto">
          {renderNotesContent()}
        </aside>
      </main>

      {/* Interactive Quiz Modal */}
      <AnimatePresence>
        {isQuizModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="w-full max-w-2xl bg-white dark:bg-[#0c243b] border border-slate-200 dark:border-[#183a59] shadow-2xl overflow-hidden my-auto"
            >
              <div className="bg-[#062c22] text-white px-4 sm:px-6 py-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-wider text-emerald-300 font-bold">
                    Lecture Check • {currentLecture.day}
                  </p>
                  <h3 className="text-base sm:text-lg font-bold truncate">
                    {currentLecture.topic}
                  </h3>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {!quizResult && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-900/90 border border-emerald-500/40 text-xs font-bold tabular-nums text-emerald-200">
                      <Timer size={14} /> {formatTime(quizTimeLeft)}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsQuizModalOpen(false)}
                    aria-label="Close quiz"
                    className="p-1.5 hover:bg-emerald-900 rounded-none"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              <div className="p-4 sm:p-6 max-h-[75vh] overflow-y-auto space-y-5">
                {!quizResult ? (
                  <>
                    {currentLecture.quiz.map((q, qIdx) => (
                      <div key={q.id} className="space-y-2.5">
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          {qIdx + 1}. {q.question}
                        </p>
                        <div className="space-y-2">
                          {q.options.map((opt, optIdx) => {
                            const selected = quizAnswers[q.id] === optIdx;
                            return (
                              <button
                                type="button"
                                key={opt}
                                onClick={() => handleSelectOption(q.id, optIdx)}
                                className={`w-full text-left px-3.5 py-2.5 border text-xs sm:text-sm transition ${
                                  selected
                                    ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-500/15 font-semibold text-emerald-950 dark:text-emerald-200'
                                    : 'border-slate-200 dark:border-[#183a59] hover:border-emerald-400'
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}

                    <div className="pt-3 border-t border-slate-200 dark:border-[#183a59] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {Object.keys(quizAnswers).length}/{currentLecture.quiz.length} answered • {PASS_THRESHOLD_PCT}% required
                      </span>
                      <button
                        type="button"
                        onClick={() => submitQuiz(false)}
                        className="px-5 py-2.5 bg-[#062c22] hover:bg-emerald-800 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 text-xs sm:text-sm font-bold transition"
                      >
                        Submit Quiz
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="space-y-5">
                    <div
                      className={`p-4 border flex items-start gap-3 ${
                        quizResult.passed
                          ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-500/40'
                          : 'bg-red-50 dark:bg-red-500/10 border-red-500/40'
                      }`}
                    >
                      {quizResult.passed ? (
                        <CheckCircle2 className="text-emerald-600 shrink-0 mt-0.5" size={22} />
                      ) : (
                        <XCircle className="text-red-600 shrink-0 mt-0.5" size={22} />
                      )}
                      <div className="space-y-1">
                        <h4 className="font-bold text-base">
                          {quizResult.passed ? 'Quiz Passed!' : 'Not Quite — Try Again'}
                        </h4>
                        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                          Score: <strong>{quizResult.scorePct}%</strong> ({quizResult.correct} correct, {quizResult.wrong} wrong, {quizResult.skipped} skipped)
                          {quizResult.timedOut ? ' • Auto-submitted on timer expiration.' : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setShowReview((v) => !v)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-300 dark:border-[#183a59] text-xs sm:text-sm font-bold"
                      >
                        <Eye size={15} /> {showReview ? 'Hide Review' : 'Review Answers'}
                      </button>
                      <button
                        type="button"
                        onClick={handleRetakeQuiz}
                        className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-300 dark:border-[#183a59] text-xs sm:text-sm font-bold"
                      >
                        <RotateCcw size={15} /> Retake
                      </button>
                      {quizResult.passed && hasNextLecture && (
                        <button
                          type="button"
                          onClick={handleContinueAfterPass}
                          className="ml-auto inline-flex items-center gap-1.5 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold"
                        >
                          Continue to Next Lecture <ChevronRight size={16} />
                        </button>
                      )}
                    </div>

                    {showReview && (
                      <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-[#183a59]">
                        {currentLecture.quiz.map((q, idx) => {
                          const chosen = quizAnswers[q.id];
                          const isRight = chosen === q.correctIndex;
                          return (
                            <div key={q.id} className="p-3 bg-slate-50 dark:bg-[#071a2b] border border-slate-200 dark:border-[#183a59] text-xs sm:text-sm space-y-1">
                              <p className="font-bold">
                                {idx + 1}. {q.question}
                              </p>
                              <p className={isRight ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}>
                                Your answer: {chosen !== undefined ? q.options[chosen] : 'Skipped'}
                              </p>
                              {!isRight && (
                                <p className="text-emerald-700 dark:text-emerald-400">
                                  Correct answer: {q.options[q.correctIndex]}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
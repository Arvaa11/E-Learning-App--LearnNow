import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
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
  FileText,
  Lock,
  Maximize,
  Pause,
  Play,
  Plus,
  Trash2,
  Unlock,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { MOCK_COURSES } from '../api/coursesApi';
import { useAppStore } from '../store/useAppStore';
import type { Course } from '../types';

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
}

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
      });
    });
  });
  return items;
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

  // Store-backed notes (matching VideoPlayerPage)
  const { notes, addNote, updateNote, deleteNote } = useAppStore();

  // Completion state (localStorage per course)
  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(`learnnow_completed_${course.id}`);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [unlockAll, setUnlockAll] = useState(false);
  const [openWeeks, setOpenWeeks] = useState<Record<number, boolean>>({ 1: true });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem(`learnnow_completed_${course.id}`);
      setCompletedIds(raw ? (JSON.parse(raw) as string[]) : []);
    } catch {
      setCompletedIds([]);
    }
  }, [course.id]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(
      `learnnow_completed_${course.id}`,
      JSON.stringify(completedIds)
    );
  }, [course.id, completedIds]);

  const activeIndex = useMemo(() => {
    if (!lectures.length) return 0;
    const found = lectures.findIndex((l) => l.id === activeParamId);
    return found >= 0 ? found : 0;
  }, [lectures, activeParamId]);

  const currentLecture = lectures[activeIndex];

  useEffect(() => {
    if (!currentLecture) return;
    setOpenWeeks((prev) => ({ ...prev, [currentLecture.week]: true }));
  }, [currentLecture]);

  const isLectureUnlocked = (index: number): boolean => {
    if (unlockAll || index === 0) return true;
    const prevId = lectures[index - 1]?.id;
    return prevId ? completedIds.includes(prevId) : true;
  };

  const isCurrentCompleted = currentLecture
    ? completedIds.includes(currentLecture.id)
    : false;

  const canGoPrev = activeIndex > 0;
  const canGoNext =
    activeIndex < lectures.length - 1 &&
    (isCurrentCompleted || unlockAll || completedIds.includes(lectures[activeIndex + 1]?.id));

  const goToIndex = (index: number) => {
    const target = lectures[index];
    if (!target || !isLectureUnlocked(index)) return;
    navigate(`/learn/${target.id}?course=${encodeURIComponent(course.id)}`);
  };

  const handleMarkCompleted = () => {
    if (!currentLecture) return;
    setCompletedIds((prev) =>
      prev.includes(currentLecture.id) ? prev : [...prev, currentLecture.id]
    );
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

  // Store-backed notes for current lecture
  const videoNotes = useMemo(
    () => notes.filter((n) => n.videoId === currentLecture?.id),
    [notes, currentLecture?.id]
  );

  const [noteInput, setNoteInput] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleSaveNote = () => {
    if (!currentLecture || !noteInput.trim()) return;
    if (editingId) {
      updateNote(editingId, noteInput.trim());
      setEditingId(null);
    } else {
      addNote(currentLecture.id, currentTime, noteInput.trim());
    }
    setNoteInput('');
  };

  const handleExportNotesMarkdown = () => {
    if (!currentLecture || videoNotes.length === 0) return;

    const grouped = new Map<string, typeof videoNotes>();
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
  }, [lectures]);

  const progressPct = lectures.length
    ? Math.round((completedIds.length / lectures.length) * 100)
    : 0;

  if (!currentLecture) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-slate-50 dark:bg-[#071a2b] text-slate-900 dark:text-white"
    >
      {/* Top Learning Bar */}
      <header className="sticky top-0 z-30 bg-[#062c22] dark:bg-[#071a2b] text-white border-b border-emerald-800/60 dark:border-[#183a59] px-4 lg:px-6 py-3">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to={`/courses/${course.id}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-none bg-emerald-900/80 dark:bg-[#0c243b] border border-emerald-600/40 dark:border-[#183a59] text-xs font-bold text-emerald-200 hover:bg-emerald-800 transition shrink-0"
            >
              <ArrowLeft size={14} /> Course Details
            </Link>
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-emerald-300 font-semibold truncate">
                {course.category} • {course.instructor}
              </p>
              <h1 className="text-sm sm:text-base font-bold truncate">{course.title}</h1>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-xs font-bold text-emerald-200">
                {completedIds.length}/{lectures.length} completed ({progressPct}%)
              </div>
              <div className="w-36 h-2 bg-emerald-950 dark:bg-[#0c243b] border border-emerald-700/40 dark:border-[#183a59] mt-1">
                <div
                  className="h-full bg-emerald-400 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => setUnlockAll((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-none border border-emerald-500/40 bg-emerald-900/60 dark:bg-[#0c243b] text-xs font-semibold text-emerald-200 hover:bg-emerald-800 transition"
            >
              {unlockAll ? <Unlock size={13} /> : <Lock size={13} />}
              {unlockAll ? 'Unlocked All' : 'Sequential Lock'}
            </button>
          </div>
        </div>
      </header>

      {/* 3-Column Workspace: Left Content (3) | Center Video (6) | Right Notepad (3) */}
      <main className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-start">
        {/* LEFT: Course Content (Modules, Time & Days) */}
        <aside className="lg:col-span-3 w-full bg-white dark:bg-[#0c243b] border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-[#183a59] lg:sticky lg:top-[61px] lg:max-h-[calc(100vh-61px)] overflow-y-auto">
          <div className="p-4 border-b border-slate-200 dark:border-[#183a59]">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-400">
              Course Content
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Complete each topic to unlock the next day.
            </p>
          </div>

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
                    <div>
                      <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                        Module {group.week} • {group.totalTime}
                      </div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">
                        {group.title}
                      </div>
                    </div>
                    <ChevronDown
                      size={16}
                      className={`text-slate-500 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="divide-y divide-slate-100 dark:divide-[#183a59]/60">
                      {group.items.map(({ lecture, index }) => {
                        const unlocked = isLectureUnlocked(index);
                        const done = completedIds.includes(lecture.id);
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
                                <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                                  <Clock size={11} /> {lecture.duration}
                                </span>
                              </div>
                              <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug mt-0.5">
                                {lecture.topic}
                              </p>
                              {!unlocked && (
                                <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                                  Locked — complete previous topic
                                </span>
                              )}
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
        </aside>

        {/* CENTER: Video Player, Description, Mark Completed & Prev/Next */}
        <section className="lg:col-span-6 w-full p-4 sm:p-6 space-y-5 bg-slate-50 dark:bg-[#071a2b]">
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
            <div className="bg-[#071a2b] text-white px-4 py-3 space-y-2 border-t border-[#183a59]">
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
              <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="hover:text-emerald-400 transition"
                  >
                    {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                  </button>
                  <span className="tabular-nums text-xs text-slate-300">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>
                  <div className="flex items-center gap-1.5">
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
                <div className="flex items-center gap-3">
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
                    <Maximize size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Lecture Description + Mark as Completed + Prev / Next */}
          <div className="rounded-none bg-white dark:bg-[#0c243b] border border-slate-200 dark:border-[#183a59] p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-400">
                  Module {currentLecture.week} • {currentLecture.day} • {currentLecture.duration}
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
                  {currentLecture.topic}
                </h2>
              </div>

              <button
                type="button"
                onClick={handleMarkCompleted}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-none text-xs font-bold transition ${
                  isCurrentCompleted
                    ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-900 dark:text-emerald-200 border border-emerald-500/40'
                    : 'bg-[#062c22] hover:bg-emerald-800 text-white'
                }`}
              >
                <CheckCircle2 size={15} />
                {isCurrentCompleted ? 'Completed' : 'Mark as completed'}
              </button>
            </div>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {currentLecture.description}
            </p>

            <div className="pt-4 border-t border-slate-200 dark:border-[#183a59] flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={!canGoPrev}
                onClick={() => goToIndex(activeIndex - 1)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-none border border-slate-300 dark:border-[#183a59] bg-white dark:bg-[#071a2b] text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed hover:border-emerald-500 transition"
              >
                <ChevronLeft size={16} /> Previous Lecture
              </button>

              <button
                type="button"
                disabled={!canGoNext}
                onClick={() => goToIndex(activeIndex + 1)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-none bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                Next Lecture <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </section>

        {/* RIGHT: Store-Backed Timestamped Notes + Export .md */}
        <aside className="lg:col-span-3 w-full bg-white dark:bg-[#0c243b] border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-[#183a59] p-4 sm:p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-[#183a59] pb-3">
            <div className="flex items-center gap-2 min-w-0">
              <FileText size={16} className="text-emerald-700 dark:text-emerald-400 shrink-0" />
              <h2 className="text-sm font-bold uppercase tracking-wider truncate">Notes</h2>
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 shrink-0">
                ({videoNotes.length})
              </span>
            </div>

            <button
              type="button"
              onClick={handleExportNotesMarkdown}
              disabled={videoNotes.length === 0}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-none border border-emerald-600/40 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-900 dark:text-emerald-200 text-[11px] font-bold hover:bg-emerald-100 disabled:opacity-40 disabled:cursor-not-allowed transition shrink-0"
            >
              <Download size={12} /> .md
            </button>
          </div>

          <div className="flex gap-2">
            <input
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveNote();
              }}
              placeholder={`Note at ${formatTime(currentTime)}...`}
              className="flex-1 min-w-0 px-3 py-2 text-sm rounded-none border border-slate-300 dark:border-[#183a59] bg-slate-50 dark:bg-[#071a2b]"
            />
            <button
              type="button"
              onClick={handleSaveNote}
              aria-label={editingId ? 'Save edited note' : 'Add note'}
              className="px-3 py-2 rounded-none bg-[#062c22] hover:bg-emerald-800 text-white shrink-0"
            >
              {editingId ? <Check size={16} /> : <Plus size={16} />}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setNoteInput('');
                }}
                aria-label="Cancel edit"
                className="px-2 py-2 rounded-none border border-slate-300 dark:border-[#183a59] shrink-0"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="space-y-2.5 overflow-y-auto flex-1">
            {videoNotes.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-8 border border-dashed border-slate-200 dark:border-[#183a59]">
                No notes for this lecture yet.
              </p>
            ) : (
              videoNotes.map((note) => (
                <div
                  key={note.id}
                  className="p-3 rounded-none bg-slate-50 dark:bg-[#071a2b] border border-slate-200 dark:border-[#183a59] space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => seekTo(note.timestamp)}
                      className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      {formatTime(note.timestamp)}
                    </button>
                    <div className="flex gap-2 text-slate-500">
                      <button
                        type="button"
                        aria-label="Edit note"
                        onClick={() => {
                          setEditingId(note.id);
                          setNoteInput(note.content);
                        }}
                        className="hover:text-emerald-500"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        type="button"
                        aria-label="Delete note"
                        onClick={() => deleteNote(note.id)}
                        className="hover:text-red-500"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                    {note.content}
                  </p>
                </div>
              ))
            )}
          </div>
        </aside>
      </main>
    </motion.div>
  );
};
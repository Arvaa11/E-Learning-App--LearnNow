import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
  Quote,
  ChevronLeft,
  ChevronRight,
  MoveHorizontal,
  Award,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { MOCK_COURSES } from '../api/coursesApi';
import { CourseCard } from '../components/CourseCard';

const PARTNERS = [
  { name: 'Google', tag: 'Career Certificates' },
  { name: 'IBM', tag: 'AI & Data Tracks' },
  { name: 'Stanford Online', tag: 'Executive Modules' },
  { name: 'MIT OpenCourseWare', tag: 'CS Foundations' },
  { name: 'DeepLearning.AI', tag: 'Applied LLM Labs' },
  { name: 'AWS', tag: 'Cloud Architecture' },
];

const DEMAND_CATEGORIES = [
  {
    category: 'AI & ML',
    courseName: 'Applied AI Agents & LLM Systems',
    learners: '42,800 learners',
    to: '/courses?category=AI+%26+ML',
  },
  {
    category: 'Web Dev',
    courseName: 'React 19 & Strict TypeScript Architecture',
    learners: '31,500 learners',
    to: '/courses?category=Web+Dev',
  },
  {
    category: 'Data Science',
    courseName: 'Decision Intelligence & Python Analytics',
    learners: '19,400 learners',
    to: '/courses?category=Data+Science',
  },
  {
    category: 'UI/UX Design',
    courseName: 'Design Systems & Accessible UI Craft',
    learners: '22,900 learners',
    to: '/courses?category=UI%2FUX+Design',
  },
  {
    category: 'Business',
    courseName: 'AI Product Strategy & Monetization',
    learners: '14,200 learners',
    to: '/courses?category=Business',
  },
  {
    category: 'AI & ML',
    courseName: 'RAG Pipelines & Vector Search Labs',
    learners: '27,600 learners',
    to: '/courses?category=AI+%26+ML&q=RAG',
  },
];

const TESTIMONIALS = [
  {
    name: 'Ayesha K.',
    role: 'Frontend Engineer',
    cohort: 'React 19 & TypeScript',
    rating: '5.0',
    quote:
      'The URL-synced filters, timestamped notes, and real project architecture helped me land interviews within three weeks.',
  },
  {
    name: 'Daniel R.',
    role: 'ML Systems Developer',
    cohort: 'Applied AI Agents',
    rating: '4.9',
    quote:
      'Zero filler. Every module goes straight into structured outputs, evaluation harnesses, and production trade-offs.',
  },
  {
    name: 'Samira H.',
    role: 'Staff Product Designer',
    cohort: 'Design Systems Craft',
    rating: '5.0',
    quote:
      'The contrast discipline, typography pairing, and motion polish feel like an actual design studio critique.',
  },
];

export const HomePage: React.FC = () => {
  const location = useLocation();
  const trending = useMemo(() => MOCK_COURSES.filter((c) => c.isTrending), []);
  const trendingItems = useMemo(() => {
    const base = [...trending, ...MOCK_COURSES.slice(3)];
    return [...base, ...base];
  }, [trending]);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const dragStartXRef = useRef(0);
  const scrollStartXRef = useRef(0);
  const didDragRef = useRef(false);
  const resumeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const targetId =
      (location.state as { scrollTo?: string } | null)?.scrollTo ||
      location.hash.replace(/^#/, '');
    if (!targetId) return;
    requestAnimationFrame(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
    });
  }, [location.pathname, location.hash, location.state]);

  const pauseAutoScroll = (delayMs = 1800) => {
    setIsPaused(true);
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
    }
    resumeTimerRef.current = window.setTimeout(() => {
      if (!isDragging) setIsPaused(false);
    }, delayMs);
  };

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    const speedPxPerSec = 42;

    const step = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      const el = trackRef.current;
      if (el && !isPaused && !isDragging) {
        const halfWidth = el.scrollWidth / 2;
        if (halfWidth > 0) {
          el.scrollLeft += speedPxPerSec * dt;
          if (el.scrollLeft >= halfWidth) {
            el.scrollLeft -= halfWidth;
          }
        }
      }
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (resumeTimerRef.current !== null) {
        window.clearTimeout(resumeTimerRef.current);
      }
    };
  }, [isPaused, isDragging]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, input, select, textarea, [data-no-drag]')) {
      return;
    }

    const el = trackRef.current;
    if (!el) return;
    didDragRef.current = false;
    setIsDragging(true);
    setIsPaused(true);
    dragStartXRef.current = e.clientX;
    scrollStartXRef.current = el.scrollLeft;
    el.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !trackRef.current) return;
    const el = trackRef.current;
    const rawDelta = e.clientX - dragStartXRef.current;
    if (Math.abs(rawDelta) > 6) {
      didDragRef.current = true;
    }
    const delta = rawDelta * 1.25;
    el.scrollLeft = scrollStartXRef.current - delta;

    const halfWidth = el.scrollWidth / 2;
    if (halfWidth > 0) {
      if (el.scrollLeft < 0) el.scrollLeft += halfWidth;
      if (el.scrollLeft >= halfWidth) el.scrollLeft -= halfWidth;
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (el && el.hasPointerCapture(e.pointerId)) {
      el.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
    pauseAutoScroll(1400);
    window.setTimeout(() => {
      didDragRef.current = false;
    }, 0);
  };

  const scrollTrack = (direction: 'left' | 'right') => {
    const el = trackRef.current;
    if (!el) return;
    pauseAutoScroll(2200);
    const offset = direction === 'left' ? -320 : 320;
    el.scrollBy({ left: offset, behavior: 'smooth' });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="overflow-x-clip"
    >
      {/* Hero with Full-Bleed Cover Image & Dark-Left to Light-Right Gradient Overlay */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#062c22] via-[#062c22]/85 to-emerald-50/20 text-white min-h-[28rem] sm:min-h-[34rem] lg:min-h-[38rem] flex items-center">
        <img
          src="/courses/hero-img.jpg"
          alt="Students collaborating on laptops"
          className="absolute inset-0 h-full w-full object-cover object-center bg-slate-900 rounded-none"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#062c22] via-[#062c22]/80 sm:via-[#062c22]/75 to-[#062c22]/30 sm:to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-10 w-full max-w-7xl mx-auto grid lg:grid-cols-12 items-end gap-6 sm:gap-8 px-4 sm:px-6 py-12 sm:py-20 lg:py-24">
          {/* Left Text Column */}
          <div className="lg:col-span-6 flex flex-col justify-center space-y-4 sm:space-y-6">
            <span className="inline-flex w-fit items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-900/90 border border-emerald-600/40 text-emerald-200 text-xs font-semibold tracking-wide">
              <Sparkles size={14} className="text-amber-300" /> Career-Ready Cohorts
            </span>
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold leading-[1.1] tracking-tight">
              Real skills don’t start in a syllabus—they start the moment you{' '}
              <span className="text-emerald-300 italic">hit play</span>.
            </h1>
            <p className="text-emerald-100/85 text-sm sm:text-lg max-w-xl leading-relaxed">
              Structured AI, frontend engineering, and analytics tracks with interactive labs,
              timestamped video notes, and verifiable outcomes.
            </p>
            <div className="flex flex-wrap gap-3 sm:gap-4 pt-1">
              <Link
                to="/courses"
                className="w-full sm:w-auto justify-center inline-flex items-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold transition shadow-lg shadow-emerald-950/40"
              >
                Explore Courses <ArrowRight size={18} />
              </Link>
            </div>
          </div>

          {/* Right Floating Badge */}
          <div className="lg:col-span-6 flex lg:justify-end">
            <div className="w-full max-w-md flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 rounded-none bg-slate-950/75 backdrop-blur-md border border-white/15 px-4 py-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <Award className="text-amber-300 shrink-0" size={20} />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">Live Cohort Mentorship</p>
                  <p className="text-[11px] text-emerald-200 truncate">4.9★ avg across 48,000+ learners</p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-400/20 text-emerald-200 text-[11px] font-semibold shrink-0">
                2026 Syllabus
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Elevated Logo Line */}
      <section className="py-7 sm:py-8 border-b border-slate-200/80 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-950">
        <p className="text-center text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 mb-4 sm:mb-5 px-4">
          Popular university courses & institutes like Google, IBM & more
        </p>
        <div className="animate-marquee-left flex w-max gap-3 sm:gap-5 px-4">
          {[...PARTNERS, ...PARTNERS].map((partner, i) => (
            <div
              key={`${partner.name}-${i}`}
              className="flex items-center gap-2.5 sm:gap-3 px-4 sm:px-5 py-2 sm:py-2.5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/80 shadow-sm shrink-0"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shrink-0" />
              <span className="font-display font-bold text-sm sm:text-base text-slate-900 dark:text-white whitespace-nowrap">
                {partner.name}
              </span>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                {partner.tag}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Prominent Featured Career Skills */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-400">
              Flagship Curriculum
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold mt-1">
              Skills that transform your career & life
            </h2>
            <p className="text-slate-600 dark:text-slate-400 mt-2 max-w-2xl text-sm sm:text-base">
              Hand-picked flagship courses with transparent discounts, verified ratings, and direct enrollment.
            </p>
          </div>
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-800 dark:text-emerald-300 hover:underline shrink-0"
          >
            View all 120+ courses <ArrowRight size={16} />
          </Link>
        </div>

        <div className="no-scrollbar -mx-4 px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 flex lg:grid lg:grid-cols-4 gap-4 sm:gap-5 overflow-x-auto lg:overflow-visible snap-x snap-mandatory lg:snap-none pb-2 lg:pb-0">
          {MOCK_COURSES.slice(0, 4).map((course, idx) => (
            <div
              key={course.id}
              className="w-[82vw] max-w-[19rem] sm:w-[19rem] lg:w-auto lg:max-w-none shrink-0 lg:shrink snap-start min-w-0 rounded-none p-2 bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-xl hover:shadow-emerald-950/10 hover:-translate-y-1 transition-all duration-300 [&_img]:rounded-none"
            >
              <CourseCard course={course} featured={idx === 0} />
            </div>
          ))}
        </div>
      </section>

      {/* Auto-Moving + Touch/Drag Trending Course Cards */}
      <section
        id="trending-skills"
        className="scroll-mt-20 py-12 sm:py-14 bg-gradient-to-b from-slate-100 to-slate-50 dark:from-slate-900/80 dark:to-slate-950 border-y border-slate-200/70 dark:border-slate-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-6 sm:mb-7 flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-1">
              <MoveHorizontal size={15} className="shrink-0" />
              <span>Auto-scrolling • Swipe or drag with your hand</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold">Trending Courses</h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollTrack('left')}
              aria-label="Scroll trending courses left"
              className="p-2.5 rounded-none bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 transition shadow-sm"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack('right')}
              aria-label="Scroll trending courses right"
              className="p-2.5 rounded-none bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 transition shadow-sm"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onClickCapture={(e) => {
            if (didDragRef.current) {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => {
            if (!isDragging) setIsPaused(false);
          }}
          className={`no-scrollbar flex gap-4 sm:gap-5 overflow-x-auto px-4 sm:px-6 pb-4 select-none touch-pan-y snap-x snap-mandatory sm:snap-none ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {trendingItems.map((course, idx) => (
            <div
              key={`${course.id}-${idx}`}
              className="w-[16.5rem] sm:w-[19rem] shrink-0 snap-start rounded-none p-2 bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-xl hover:shadow-emerald-950/10 hover:-translate-y-1 transition-all duration-300 [&_img]:rounded-none"
            >
              <CourseCard course={course} />
            </div>
          ))}
        </div>
      </section>

      {/* Light Editorial Testimonials */}
      <section className="relative overflow-hidden bg-gradient-to-b from-emerald-50/70 via-white to-slate-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 text-slate-900 dark:text-white py-14 sm:py-20 px-4 sm:px-6 border-y border-emerald-900/10 dark:border-slate-800">
        <div className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 h-64 w-full max-w-[36rem] rounded-full bg-emerald-200/45 dark:bg-emerald-500/10 blur-3xl" />
        <div className="max-w-7xl mx-auto relative">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">
              Learner Stories
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold mt-2 text-slate-900 dark:text-white">
              Trusted by builders advancing every week
            </h2>
            <p className="text-slate-600 dark:text-slate-400 mt-2 text-sm sm:text-base">
              Real feedback from engineers, analysts, and designers shipping production work.
            </p>
          </div>

          <div className="no-scrollbar -mx-4 px-4 sm:-mx-6 sm:px-6 md:mx-0 md:px-0 flex md:grid md:grid-cols-3 gap-5 sm:gap-6 max-w-5xl md:mx-auto overflow-x-auto md:overflow-visible snap-x snap-mandatory md:snap-none pb-2 md:pb-0">
            {TESTIMONIALS.map((t) => (
              <blockquote
                key={t.name}
                className="w-[84vw] max-w-[22rem] md:w-auto md:max-w-none shrink-0 md:shrink snap-start relative rounded-none p-5 sm:p-7 bg-white dark:bg-slate-900/90 border border-emerald-900/10 dark:border-emerald-700/35 shadow-lg shadow-emerald-950/5 hover:shadow-xl hover:shadow-emerald-950/10 hover:border-emerald-400/50 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between gap-5 sm:gap-6"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4 sm:mb-5">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-none bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-transparent">
                      <Quote size={18} />
                    </span>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/70 text-emerald-800 dark:text-emerald-200 border border-emerald-200/60 dark:border-transparent">
                      ★ {t.rating} • {t.cohort}
                    </span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-200 text-sm sm:text-base leading-relaxed">
                    “{t.quote}”
                  </p>
                </div>

                <footer className="pt-4 border-t border-slate-100 dark:border-emerald-800/40 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 dark:text-white truncate">{t.name}</div>
                    <div className="text-xs text-emerald-700 dark:text-emerald-300/80 font-medium truncate">
                      {t.role}
                    </div>
                  </div>
                  <ShieldCheck size={18} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Skills in Demand (Light BG, Left Copy, Right 3x2 Category Cards) */}
      <section className="bg-slate-50 dark:bg-slate-900/70 border-y border-slate-200/80 dark:border-slate-800 py-12 sm:py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-4 space-y-3">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">
              Market Signals
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white leading-tight">
              Skills in demand
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base leading-relaxed">
              Explore high-growth course categories and jump straight into the filtered catalog for each track.
            </p>
          </div>

          <div className="lg:col-span-8 no-scrollbar -mx-4 px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 flex sm:grid sm:grid-cols-2 md:grid-cols-3 gap-4 max-w-none lg:max-w-3xl overflow-x-auto sm:overflow-visible snap-x snap-mandatory sm:snap-none pb-2 sm:pb-0">
            {DEMAND_CATEGORIES.map((item) => (
              <Link
                key={`${item.category}-${item.courseName}`}
                to={item.to}
                className="w-[74vw] max-w-[17rem] sm:w-auto sm:max-w-none shrink-0 sm:shrink snap-start group min-w-0 rounded-none bg-white dark:bg-slate-950 border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-sm hover:shadow-lg hover:shadow-emerald-950/10 hover:-translate-y-1 hover:border-emerald-500/60 transition-all duration-300 flex flex-col justify-between gap-4"
              >
                <div>
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-1.5">
                    {item.category}
                  </span>
                  <h3 className="font-display font-bold text-sm sm:text-base text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors leading-snug">
                    {item.courseName}
                  </h3>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                  <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
                    <Users size={13} className="text-emerald-600 shrink-0" />
                    <span className="truncate">{item.learners}</span>
                  </span>
                  <ArrowRight
                    size={14}
                    className="group-hover:translate-x-0.5 transition-transform text-emerald-700 dark:text-emerald-400 shrink-0"
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Light AI Fluency Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16">
        <div className="relative overflow-hidden rounded-none bg-gradient-to-br from-emerald-50 via-white to-teal-50/80 dark:from-[#062c22] dark:via-emerald-950 dark:to-[#041d17] text-slate-900 dark:text-white p-5 sm:p-12 grid lg:grid-cols-12 gap-7 sm:gap-9 items-center border border-emerald-900/15 dark:border-emerald-700/40 shadow-xl shadow-emerald-950/5">
          <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-emerald-300/35 dark:bg-emerald-500/15 blur-3xl" />

          <div className="lg:col-span-7 relative space-y-3 sm:space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-900/80 text-emerald-800 dark:text-emerald-200 text-xs font-bold tracking-wide border border-emerald-200/80 dark:border-emerald-700/40">
              <Sparkles size={13} className="text-emerald-700 dark:text-amber-300" /> Future-Proof Track
            </span>
            <h2 className="text-2xl sm:text-4xl lg:text-[2.65rem] font-bold leading-tight text-slate-900 dark:text-white">
              AI fluency is the new baseline—future-proof your career now.
            </h2>
            <p className="text-slate-600 dark:text-emerald-100/85 text-sm sm:text-lg max-w-xl leading-relaxed">
              Build real workflows, evaluate outputs, and stay ahead of shifting industry demands.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3 sm:gap-4">
              <Link
                to="/courses?category=AI+%26+ML"
                className="w-full sm:w-auto justify-center inline-flex items-center gap-2 px-5 sm:px-6 py-3 sm:py-3.5 rounded-none bg-[#062c22] hover:bg-emerald-800 dark:bg-white dark:hover:bg-emerald-50 text-white dark:text-[#062c22] font-bold transition shadow-md"
              >
                Browse AI Courses <ArrowRight size={17} />
              </Link>
              <span className="text-xs font-semibold text-emerald-800/80 dark:text-emerald-200/80">
                Hands-on RAG, evals & agent labs
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 relative">
            <div className="rounded-none p-2.5 sm:p-3.5 bg-white/95 dark:bg-emerald-400/20 border border-emerald-900/10 dark:border-emerald-300/30 shadow-xl shadow-emerald-950/10">
              <img
                src="/courses/hero-img.jpg"
                alt="Developer reviewing AI architecture"
                className="rounded-none h-48 sm:h-64 w-full object-cover bg-slate-900"
              />
            </div>
          </div>
        </div>
      </section>
    </motion.div>
  );
};
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Infinity as InfinityIcon,
  PlayCircle,
  Quote,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
  Users,
} from 'lucide-react';
import { fetchCoursesPage } from '../api/coursesApi';
import { CourseCard, CourseCardSkeleton } from '../components/CourseCard';

const HERO_IMAGE_SRC = '/courses/courses-hero.jpg';

const PLATFORM_HIGHLIGHTS = [
  {
    icon: PlayCircle,
    text: 'Learn in-demand skills with over 250,000 video courses',
  },
  {
    icon: UserCheck,
    text: 'Choose courses taught by real-world experts',
  },
  {
    icon: InfinityIcon,
    text: 'Learn at your own pace, with lifetime access on mobile and desktop',
  },
];

const POPULAR_EXPERTS = [
  {
    name: 'Dr. Elena Rostova',
    role: 'Principal AI Architect',
    specialty: 'AI Agents & RAG Systems',
    rating: '4.9',
    learners: '42.8K',
    coursesCount: 4,
    initials: 'ER',
  },
  {
    name: 'Marcus Vance',
    role: 'Staff Frontend Engineer',
    specialty: 'React 19 & TypeScript',
    rating: '4.8',
    learners: '31.5K',
    coursesCount: 3,
    initials: 'MV',
  },
  {
    name: 'Clara Lin',
    role: 'Design Systems Lead',
    specialty: 'UI Tokens & Accessibility',
    rating: '4.9',
    learners: '22.9K',
    coursesCount: 3,
    initials: 'CL',
  },
  {
    name: 'Dr. Tariq Mahmood',
    role: 'Head of Decision Analytics',
    specialty: 'Python, SQL & Forecasting',
    rating: '4.7',
    learners: '19.4K',
    coursesCount: 2,
    initials: 'TM',
  },
];

const SUCCESS_STORIES = [
  {
    name: 'Ayesha K.',
    role: 'Frontend Engineer',
    cohort: 'React 19 & TypeScript',
    outcome: 'Hired in 3 weeks',
    rating: '5.0',
    quote:
      'The URL-synced filters, timestamped notes, and real project architecture helped me land interviews within three weeks.',
  },
  {
    name: 'Daniel R.',
    role: 'ML Systems Developer',
    cohort: 'Applied AI Agents',
    outcome: 'Promoted to Senior',
    rating: '4.9',
    quote:
      'Zero filler. Every module goes straight into structured outputs, evaluation harnesses, and production trade-offs.',
  },
  {
    name: 'Samira H.',
    role: 'Staff Product Designer',
    cohort: 'Design Systems Craft',
    outcome: 'Led design-system rollout',
    rating: '5.0',
    quote:
      'The contrast discipline, typography pairing, and motion polish feel like an actual design studio critique.',
  },
];

export const CoursesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const category = searchParams.get('category') || 'All';
  const sort = searchParams.get('sort') || 'popular';
  const maxPrice = Number(searchParams.get('maxPrice') || 200);
  const minRating = Number(searchParams.get('minRating') || 0);
  const queryParam = searchParams.get('q') || '';

  const [searchInput, setSearchInput] = useState(queryParam);

  useEffect(() => {
    setSearchInput(queryParam);
  }, [queryParam]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (searchInput) next.set('q', searchInput);
        else next.delete('q');
        return next;
      });
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput, setSearchParams]);

  const updateFilter = (key: string, value: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value && value !== 'All') next.set(key, value);
      else next.delete(key);
      return next;
    });
  };

  const handleSelectExpert = (expertName: string) => {
    setSearchInput(expertName);
    updateFilter('q', expertName);
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  const {
    data,
    isLoading,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ['courses', { category, sort, maxPrice, minRating, q: queryParam }],
    queryFn: ({ pageParam = 1 }) =>
      fetchCoursesPage({ page: pageParam, category, sort, maxPrice, minRating, q: queryParam }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage ?? undefined,
    retry: 2,
  });

  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const node = loadMoreRef.current;
    if (!node || !hasNextPage || isFetchingNextPage) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) fetchNextPage();
      },
      { threshold: 0.5 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const allCourses = useMemo(
    () => data?.pages.flatMap((p) => p.items) ?? [],
    [data]
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="overflow-x-clip"
    >
      {/* Hero matching HomePage: Full-Bleed Cover Image & Dark-Left to Light-Right Gradient */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#062c22] via-[#062c22]/85 to-emerald-50/20 text-white min-h-[28rem] sm:min-h-[34rem] lg:min-h-[38rem] flex items-center">
        <img
          src={HERO_IMAGE_SRC}
          alt="Students collaborating on laptops"
          className="absolute inset-0 h-full w-full object-cover object-center bg-slate-900 rounded-none"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#062c22] via-[#062c22]/80 sm:via-[#062c22]/75 to-[#062c22]/30 sm:to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-10 w-full max-w-7xl mx-auto grid lg:grid-cols-12 items-end gap-6 sm:gap-8 px-4 sm:px-6 py-12 sm:py-20 lg:py-24">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-4 sm:space-y-6">
            <span className="inline-flex w-fit items-center gap-2 px-3 py-1.5 rounded-none bg-emerald-900/90 border border-emerald-600/40 text-emerald-200 text-xs font-semibold tracking-wide">
              <Sparkles size={14} className="text-amber-300" /> Full Course Catalog
            </span>
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold leading-[1.1] tracking-tight">
              Explore courses &amp; <span className="text-emerald-300 italic">enroll now</span>.
            </h1>
            <p className="text-emerald-100/85 text-sm sm:text-lg max-w-xl leading-relaxed">
              Shareable URL filters, debounced search, and infinite scroll powered by TanStack Query.
            </p>
            <div className="flex flex-wrap gap-6 sm:gap-8 pt-1 text-sm">
              <div>
                <strong className="text-xl sm:text-2xl block">120+</strong>
                <span className="text-emerald-100/80">Courses</span>
              </div>
              <div>
                <strong className="text-xl sm:text-2xl block">48K+</strong>
                <span className="text-emerald-100/80">Learners</span>
              </div>
              <div>
                <strong className="text-xl sm:text-2xl block">4.8★</strong>
                <span className="text-emerald-100/80">Avg Rating</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 sm:gap-4 pt-1">
              <a
                href="#catalog"
                className="w-full sm:w-auto justify-center inline-flex items-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-none bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold transition shadow-lg shadow-emerald-950/40"
              >
                Browse Catalog <ArrowRight size={18} />
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 flex lg:justify-end">
            <div className="w-full max-w-md flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 rounded-none bg-[#071a2b]/85 backdrop-blur-md border border-white/15 px-4 py-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <Award className="text-amber-300 shrink-0" size={20} />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">Books &amp; Guided Tracks</p>
                  <p className="text-[11px] text-emerald-200 truncate">Verified syllabi &amp; instant access</p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-none bg-emerald-400/20 text-emerald-200 text-[11px] font-semibold shrink-0">
                2026 Syllabus
              </span>
            </div>
          </div>
        </div>
      </section>

      <div id="catalog" className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="flex flex-col lg:flex-row gap-3 sm:gap-4 lg:items-center justify-between mb-6 sm:mb-8">
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 lg:pb-0 lg:flex-wrap">
            {['All', 'AI & ML', 'Web Dev', 'Data Science', 'UI/UX Design', 'Business'].map((cat) => (
              <button
                type="button"
                key={cat}
                onClick={() => updateFilter('category', cat)}
                className={`shrink-0 whitespace-nowrap px-3.5 sm:px-4 py-2 rounded-none text-xs sm:text-sm font-medium transition ${
                  category === cat
                    ? 'bg-emerald-700 text-white'
                    : 'bg-white dark:bg-[#0c243b] border border-slate-200 dark:border-[#183a59]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 w-full lg:w-auto">
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search courses..."
              aria-label="Search courses"
              className="w-full px-3.5 py-2 rounded-none border bg-white dark:bg-[#0c243b] border-slate-200 dark:border-[#183a59] text-sm"
            />
            <select
              value={sort}
              onChange={(e) => updateFilter('sort', e.target.value)}
              aria-label="Sort courses"
              className="w-full px-3 py-2 rounded-none border bg-white dark:bg-[#0c243b] border-slate-200 dark:border-[#183a59] text-sm"
            >
              <option value="popular">Popular</option>
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="rating">Highest Rated</option>
            </select>
            <select
              value={String(minRating)}
              onChange={(e) => updateFilter('minRating', e.target.value)}
              aria-label="Minimum rating"
              className="w-full px-3 py-2 rounded-none border bg-white dark:bg-[#0c243b] border-slate-200 dark:border-[#183a59] text-sm"
            >
              <option value="0">All Ratings</option>
              <option value="4.5">4.5★ &amp; up</option>
              <option value="4.8">4.8★ &amp; up</option>
            </select>
          </div>
        </div>

        {isLoading && (
          <div className="no-scrollbar -mx-4 px-4 sm:-mx-6 sm:px-6 sm:mx-0 sm:px-0 flex sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 items-stretch overflow-x-auto sm:overflow-visible snap-x snap-mandatory sm:snap-none pb-2 sm:pb-0">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="w-[82vw] max-w-[20rem] sm:w-auto sm:max-w-none shrink-0 sm:shrink snap-start min-w-0">
                <CourseCardSkeleton />
              </div>
            ))}
          </div>
        )}

        {isError && (
          <div className="text-center py-14 px-4 bg-white dark:bg-[#0c243b] rounded-none border border-red-200 dark:border-red-900/50">
            <p className="text-red-600 dark:text-red-400 font-medium mb-4">
              Failed to load courses. Please try again.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="px-5 py-2 rounded-none bg-emerald-700 text-white text-sm font-medium"
            >
              Retry
            </button>
          </div>
        )}

        {!isLoading && !isError && allCourses.length === 0 && (
          <div className="text-center py-14 px-4 text-slate-500 dark:text-slate-300">
            <p className="text-lg font-medium">No courses match your filters.</p>
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className="mt-4 text-emerald-700 dark:text-emerald-400 underline text-sm"
            >
              Clear all filters
            </button>
          </div>
        )}

        <div className="no-scrollbar -mx-4 px-4 sm:-mx-6 sm:px-6 sm:mx-0 sm:px-0 flex sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 items-stretch overflow-x-auto sm:overflow-visible snap-x snap-mandatory sm:snap-none pb-2 sm:pb-0">
          {allCourses.map((course) => (
            <div
              key={course.id}
              className="w-[82vw] max-w-[20rem] sm:w-auto sm:max-w-none shrink-0 sm:shrink snap-start min-w-0 rounded-none p-2 bg-white dark:bg-[#0c243b] border border-slate-200/80 dark:border-[#183a59] shadow-sm hover:shadow-xl transition-all duration-300 [&_img]:!rounded-none"
            >
              <CourseCard course={course} />
            </div>
          ))}
        </div>

        <div ref={loadMoreRef} className="h-14 sm:h-16 flex items-center justify-center mt-4 sm:mt-6">
          {isFetchingNextPage && (
            <span className="text-sm text-slate-500 dark:text-slate-400">
              Loading more courses...
            </span>
          )}
        </div>
      </div>

      {/* Platform Highlights — Bright Green Band (shifts to navy in dark mode) */}
      <section className="bg-gradient-to-r from-[#0f5132] via-emerald-700 to-[#0f5132] dark:from-[#071a2b] dark:via-[#0c243b] dark:to-[#071a2b] border-y border-emerald-600/40 dark:border-[#183a59] py-10 sm:py-12 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto no-scrollbar -mx-4 px-4 sm:-mx-6 sm:px-6 md:mx-0 md:px-0 flex md:grid md:grid-cols-3 gap-4 sm:gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory md:snap-none pb-2 md:pb-0">
          {PLATFORM_HIGHLIGHTS.map(({ icon: Icon, text }, idx) => (
            <div
              key={text}
              className="w-[82vw] max-w-[21rem] md:w-auto md:max-w-none shrink-0 md:shrink snap-start group min-w-0 rounded-none bg-emerald-50 dark:bg-[#0c243b] border border-emerald-200 dark:border-[#183a59] p-5 sm:p-6 shadow-md hover:border-white hover:-translate-y-0.5 transition-all duration-300 flex items-start gap-3.5 sm:gap-4"
            >
              <span className="inline-flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-none bg-[#062c22] dark:bg-emerald-500/15 border border-emerald-700/30 dark:border-emerald-400/30 text-emerald-300 font-bold">
                <Icon size={20} />
              </span>
              <div className="space-y-1 min-w-0">
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-800 dark:text-emerald-300">
                  0{idx + 1} • Why LearnNow
                </span>
                <p className="text-sm sm:text-[15px] font-semibold text-[#062c22] dark:text-white leading-snug">
                  {text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Popular Experts Section */}
      <section className="bg-white dark:bg-[#0c243b] border-b border-slate-200/80 dark:border-[#183a59] py-12 sm:py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-8 sm:mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">
                Faculty &amp; Practitioners
              </span>
              <h2 className="text-2xl sm:text-4xl font-bold mt-1.5 sm:mt-2 text-slate-900 dark:text-white">
                Popular experts
              </h2>
              <p className="text-slate-600 dark:text-slate-400 mt-1.5 text-sm sm:text-base">
                Learn directly from instructors shipping production systems across AI, frontend, and design.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleSelectExpert('')}
              className="w-fit text-sm font-bold text-emerald-700 dark:text-emerald-400 hover:underline shrink-0"
            >
              View all instructors
            </button>
          </div>

          <div className="no-scrollbar -mx-4 px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 flex lg:grid lg:grid-cols-4 gap-4 sm:gap-5 overflow-x-auto lg:overflow-visible snap-x snap-mandatory lg:snap-none pb-2 lg:pb-0">
            {POPULAR_EXPERTS.map((expert) => (
              <button
                type="button"
                key={expert.name}
                onClick={() => handleSelectExpert(expert.name)}
                className="w-[78vw] max-w-[19rem] sm:w-[19rem] lg:w-auto lg:max-w-none shrink-0 lg:shrink snap-start group min-w-0 text-left rounded-none p-5 sm:p-6 bg-slate-50 dark:bg-[#071a2b] border border-slate-200/90 dark:border-[#183a59] hover:border-emerald-500/60 hover:shadow-xl transition-all duration-300 flex flex-col justify-between gap-5"
              >
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span className="inline-flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-none bg-[#062c22] text-emerald-300 font-display font-bold text-sm sm:text-base border border-emerald-500/30">
                      {expert.initials}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-none bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-500/30 shrink-0">
                      <Star size={12} className="fill-amber-400 text-amber-400" />
                      {expert.rating}
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors truncate">
                    {expert.name}
                  </h3>
                  <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5 truncate">
                    {expert.role}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
                    {expert.specialty}
                  </p>
                </div>

                <div className="pt-3.5 border-t border-slate-200/80 dark:border-[#183a59] flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1 font-medium truncate">
                    <Users size={13} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="truncate">{expert.learners} learners</span>
                  </span>
                  <span className="font-bold text-slate-800 dark:text-slate-200 shrink-0">
                    {expert.coursesCount} courses
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Success Stories Section */}
      <section className="relative overflow-hidden bg-slate-50 dark:bg-[#071a2b] border-t border-slate-200/80 dark:border-[#183a59] py-14 sm:py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">
              Success Stories
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold mt-2 text-slate-900 dark:text-white">
              Real learners. Real career outcomes.
            </h2>
            <p className="text-slate-600 dark:text-slate-400 mt-2 text-sm sm:text-base">
              See how engineers, analysts, and designers used these tracks to level up and ship production work.
            </p>
          </div>

          <div className="no-scrollbar -mx-4 px-4 sm:-mx-6 sm:px-6 md:mx-0 md:px-0 flex md:grid md:grid-cols-3 gap-5 sm:gap-6 overflow-x-auto md:overflow-visible snap-x snap-mandatory md:snap-none pb-2 md:pb-0">
            {SUCCESS_STORIES.map((story) => (
              <blockquote
                key={story.name}
                className="w-[84vw] max-w-[22rem] md:w-auto md:max-w-none shrink-0 md:shrink snap-start min-w-0 rounded-none p-5 sm:p-7 bg-white dark:bg-[#0c243b] border border-slate-200/90 dark:border-[#183a59] shadow-sm hover:shadow-xl hover:border-emerald-500/50 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between gap-5 sm:gap-6"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4 sm:mb-5">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-none bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-500/30">
                      <Quote size={18} />
                    </span>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-none bg-emerald-50 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 border border-emerald-200/60 dark:border-emerald-500/30">
                      {story.outcome}
                    </span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-200 text-sm sm:text-base leading-relaxed">
                    “{story.quote}”
                  </p>
                </div>

                <footer className="pt-4 border-t border-slate-100 dark:border-[#183a59] flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 dark:text-white truncate">{story.name}</div>
                    <div className="text-xs text-emerald-700 dark:text-emerald-300/90 font-medium truncate">
                      {story.role} • {story.cohort}
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 shrink-0">
                    <span>★ {story.rating}</span>
                    <ShieldCheck size={17} className="text-emerald-600 dark:text-emerald-400" />
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>
    </motion.div>
  );
};
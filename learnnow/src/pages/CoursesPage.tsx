import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { fetchCoursesPage } from '../api/coursesApi';
import { CourseCard, CourseCardSkeleton } from '../components/CourseCard';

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
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <section className="bg-[#062c22] text-white py-14 px-6">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-8 items-center">
          <div>
            <h1 className="text-4xl font-bold mb-3">Explore Courses & Enroll</h1>
            <p className="text-emerald-100 mb-6">
              Shareable URL filters, debounced search, and infinite scroll powered by TanStack Query.
            </p>
            <div className="flex gap-8 text-sm">
              <div><strong className="text-2xl block">120+</strong>Courses</div>
              <div><strong className="text-2xl block">48K+</strong>Learners</div>
              <div><strong className="text-2xl block">4.8★</strong>Avg Rating</div>
            </div>
          </div>
          <div className="hidden md:flex justify-end">
            <div className="w-64 h-40 rounded-2xl bg-emerald-900/60 border border-emerald-700/50 flex items-center justify-center text-emerald-200 text-sm font-medium">
              Books & Guided Tracks
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex flex-wrap gap-3 items-center justify-between mb-8">
          <div className="flex flex-wrap gap-2">
            {['All', 'AI & ML', 'Web Dev', 'Data Science', 'UI/UX Design', 'Business'].map((cat) => (
              <button
                key={cat}
                onClick={() => updateFilter('category', cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                  category === cat
                    ? 'bg-emerald-700 text-white'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search courses..."
              className="px-4 py-2 rounded-lg border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-sm"
            />
            <select
              value={sort}
              onChange={(e) => updateFilter('sort', e.target.value)}
              className="px-3 py-2 rounded-lg border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-sm"
            >
              <option value="popular">Popular</option>
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="rating">Highest Rated</option>
            </select>
            <select
              value={String(minRating)}
              onChange={(e) => updateFilter('minRating', e.target.value)}
              className="px-3 py-2 rounded-lg border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-sm"
            >
              <option value="0">All Ratings</option>
              <option value="4.5">4.5★ & up</option>
              <option value="4.8">4.8★ & up</option>
            </select>
          </div>
        </div>

        {isLoading && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => <CourseCardSkeleton key={i} />)}
          </div>
        )}

        {isError && (
          <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-red-200 dark:border-red-900/50">
            <p className="text-red-600 dark:text-red-400 font-medium mb-4">
              Failed to load courses. Please try again.
            </p>
            <button
              onClick={() => refetch()}
              className="px-5 py-2 rounded-lg bg-emerald-700 text-white text-sm font-medium"
            >
              Retry
            </button>
          </div>
        )}

        {!isLoading && !isError && allCourses.length === 0 && (
          <div className="text-center py-16 text-slate-500">
            <p className="text-lg font-medium">No courses match your filters.</p>
            <button
              onClick={() => setSearchParams({})}
              className="mt-4 text-emerald-700 dark:text-emerald-400 underline text-sm"
            >
              Clear all filters
            </button>
          </div>
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {allCourses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>

        <div ref={loadMoreRef} className="h-16 flex items-center justify-center mt-6">
          {isFetchingNextPage && <span className="text-sm text-slate-500">Loading more courses...</span>}
        </div>
      </div>
    </motion.div>
  );
};

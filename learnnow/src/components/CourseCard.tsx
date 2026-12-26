import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Users, Sparkles, ArrowUpRight } from 'lucide-react';
import type { Course } from '../types';

const FALLBACK_CARD_IMAGE = '';

export const CourseCardSkeleton: React.FC = () => (
  <div className="min-w-0 rounded-none border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#071a2b] overflow-hidden animate-pulse">
    <div className="p-2 sm:p-2.5 pb-0">
      <div className="h-44 sm:h-52 bg-slate-200 dark:bg-[#0c243b] rounded-none" />
    </div>
    <div className="p-4 sm:p-6 space-y-3">
      <div className="h-5 bg-slate-200 dark:bg-[#0c243b] rounded w-3/4" />
      <div className="h-4 bg-slate-200 dark:bg-[#0c243b] rounded w-1/2" />
      <div className="h-10 bg-slate-200 dark:bg-[#0c243b] rounded-none w-full mt-4" />
    </div>
  </div>
);

export const CourseCard: React.FC<{ course: Course; featured?: boolean }> = ({
  course,
  featured = false,
}) => {
  const navigate = useNavigate();
  const [imgSrc, setImgSrc] = useState(course.image || FALLBACK_CARD_IMAGE);
  const [fallbackApplied, setFallbackApplied] = useState(false);

  useEffect(() => {
    setImgSrc(course.image || FALLBACK_CARD_IMAGE);
    setFallbackApplied(false);
  }, [course.id, course.image]);

  const discount = Math.round(((course.originalPrice - course.price) / course.originalPrice) * 100);

  return (
    <motion.article
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      className={`group min-w-0 h-full rounded-none border bg-white dark:bg-[#071a2b] overflow-hidden flex flex-col transition-shadow ${
        featured
          ? 'border-emerald-500/40 shadow-xl shadow-emerald-950/10 ring-1 ring-emerald-500/20'
          : 'border-slate-200/90 dark:border-[#183a59] shadow-sm hover:shadow-xl'
      }`}
    >
      <div className="p-2 sm:p-2.5 pb-0 shrink-0">
        <Link
          to={`/courses/${course.id}`}
          className={`relative block overflow-hidden rounded-none ${
            featured ? 'h-44 sm:h-56' : 'h-40 sm:h-48'
          }`}
        >
          {imgSrc ? (
            <img
              src={imgSrc}
              alt={course.title}
              draggable={false}
              className="w-full h-full object-cover rounded-none group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
              onError={() => {
                if (fallbackApplied) return;
                setFallbackApplied(true);
                setImgSrc(FALLBACK_CARD_IMAGE);
              }}
            />
          ) : (
            <div className="w-full h-full bg-slate-900 rounded-none" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent" />
          <div className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 flex flex-wrap items-center gap-1.5 sm:gap-2 pr-2">
            <span className="px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-white/95 text-[#062c22] text-[10px] sm:text-[11px] font-bold tracking-wide shadow">
              {course.category}
            </span>
            {discount > 0 && (
              <span className="px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-emerald-500 text-slate-950 text-[10px] sm:text-[11px] font-extrabold shadow">
                -{discount}%
              </span>
            )}
          </div>
          <div className="absolute bottom-2.5 left-2.5 right-2.5 sm:bottom-3 sm:left-3 sm:right-3 flex items-center justify-between gap-2 text-white text-[11px] sm:text-xs">
            <span className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-slate-950/70 backdrop-blur truncate">
              <Sparkles size={12} className="text-amber-300 shrink-0" />
              <span className="truncate">{course.level}</span>
            </span>
            <span className="inline-flex items-center gap-0.5 font-medium text-emerald-200 shrink-0">
              <span className="hidden sm:inline">View syllabus</span>
              <span className="sm:hidden">Syllabus</span>
              <ArrowUpRight size={14} />
            </span>
          </div>
        </Link>
      </div>

      <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between gap-4 sm:gap-5 min-w-0">
        <div className="min-w-0">
          <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-1 truncate">
            {course.subfield} • {course.instructor}
          </p>
          <Link to={`/courses/${course.id}`}>
            <h3 className="font-display font-bold text-lg sm:text-xl leading-snug min-h-[3rem] sm:min-h-[3.5rem] line-clamp-2 text-slate-900 dark:text-white group-hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors">
              {course.title}
            </h3>
          </Link>

          <div className="mt-2.5 sm:mt-3 min-h-[1.75rem] flex flex-wrap items-center gap-2 sm:gap-2.5 text-[11px] sm:text-xs">
            {course.isBestSeller && (
              <span className="px-2 sm:px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold">
                Best Seller
              </span>
            )}
            <span className="inline-flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-200">
              <Star size={13} className="fill-amber-400 text-amber-400 shrink-0" />
              {course.rating.toFixed(1)}
            </span>
            <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
              <Users size={13} className="shrink-0" />
              {course.learners.toLocaleString()} learners
            </span>
          </div>
        </div>

        <div className="mt-auto shrink-0 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-3 pt-3.5 sm:pt-4 border-t border-slate-100 dark:border-[#183a59]">
          <div className="flex items-baseline gap-1.5 sm:gap-2 shrink-0">
            <span className="text-[11px] sm:text-xs line-through text-slate-400">
              ${course.originalPrice}
            </span>
            <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              ${course.price}
            </span>
          </div>
          <button
            type="button"
            onClick={() => navigate(`/courses/${course.id}`)}
            className="w-full sm:w-auto shrink-0 whitespace-nowrap px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-none bg-[#062c22] hover:bg-emerald-700 text-white text-xs font-bold tracking-wide transition shadow-sm"
          >
            Enroll Course
          </button>
        </div>
      </div>
    </motion.article>
  );
};
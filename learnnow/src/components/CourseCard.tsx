import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Users, Sparkles, ArrowUpRight } from 'lucide-react';
import type { Course } from '../types';
import { useAppStore } from '../store/useAppStore';

export const CourseCardSkeleton: React.FC = () => (
  <div className="rounded-none border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden animate-pulse">
    <div className="p-2.5 pb-0">
      <div className="h-52 bg-slate-200 dark:bg-slate-800 rounded-none" />
    </div>
    <div className="p-6 space-y-3">
      <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
      <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/2" />
      <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-none w-full mt-4" />
    </div>
  </div>
);

export const CourseCard: React.FC<{ course: Course; featured?: boolean }> = ({
  course,
  featured = false,
}) => {
  const addToCart = useAppStore((s) => s.addToCart);
  const discount = Math.round(((course.originalPrice - course.price) / course.originalPrice) * 100);

  return (
    <motion.article
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      className={`group h-full rounded-none border bg-white dark:bg-slate-900 overflow-hidden flex flex-col transition-shadow ${
        featured
          ? 'border-emerald-500/40 shadow-xl shadow-emerald-950/10 ring-1 ring-emerald-500/20'
          : 'border-slate-200/90 dark:border-slate-800 shadow-sm hover:shadow-xl'
      }`}
    >
      <div className="p-2.5 pb-0 shrink-0">
        <Link
          to={`/courses/${course.id}`}
          className={`relative block overflow-hidden rounded-none ${featured ? 'h-56' : 'h-48'}`}
        >
          <img
            src={course.image}
            alt={course.title}
            draggable={false}
            className="w-full h-full object-cover rounded-none group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent" />
          <div className="absolute top-3 left-3 flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-white/95 text-[#062c22] text-[11px] font-bold tracking-wide shadow">
              {course.category}
            </span>
            {discount > 0 && (
              <span className="px-2.5 py-1 rounded-full bg-emerald-500 text-slate-950 text-[11px] font-extrabold shadow">
                -{discount}%
              </span>
            )}
          </div>
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-950/70 backdrop-blur">
              <Sparkles size={12} className="text-amber-300" />
              {course.level}
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-emerald-200">
              View syllabus <ArrowUpRight size={14} />
            </span>
          </div>
        </Link>
      </div>

      <div className="p-6 flex-1 flex flex-col justify-between gap-5">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-1 truncate">
            {course.subfield} • {course.instructor}
          </p>
          <Link to={`/courses/${course.id}`}>
            <h3 className="font-display font-bold text-xl leading-snug min-h-[3.5rem] line-clamp-2 text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
              {course.title}
            </h3>
          </Link>

          <div className="mt-3 min-h-[1.75rem] flex flex-wrap items-center gap-2.5 text-xs">
            {course.isBestSeller && (
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold">
                Best Seller
              </span>
            )}
            <span className="inline-flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-200">
              <Star size={14} className="fill-amber-400 text-amber-400" />
              {course.rating.toFixed(1)}
            </span>
            <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
              <Users size={14} />
              {course.learners.toLocaleString()} learners
            </span>
          </div>
        </div>

        <div className="mt-auto shrink-0 flex items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-baseline gap-2 shrink-0">
            <span className="text-xs line-through text-slate-400">${course.originalPrice}</span>
            <span className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              ${course.price}
            </span>
          </div>
          <button
            type="button"
            onClick={() => addToCart(course)}
            className="shrink-0 whitespace-nowrap px-4 py-2.5 rounded-none bg-[#062c22] hover:bg-emerald-700 text-white text-xs font-bold tracking-wide transition shadow-sm"
          >
            Enroll Course
          </button>
        </div>
      </div>
    </motion.article>
  );
};
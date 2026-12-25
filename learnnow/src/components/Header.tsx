import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, Moon, Sun, Globe, GraduationCap } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme, cart, language, setLanguage } = useAppStore();
  const [query, setQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/courses?q=${encodeURIComponent(trimmed)}` : '/courses');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-950/90 backdrop-blur border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-bold text-xl tracking-tight text-[#062c22] dark:text-emerald-400"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#062c22] text-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-400 shadow-sm">
              <GraduationCap size={18} />
            </span>
            <span>LearnNow</span>
          </Link>
          <nav className="hidden md:flex items-center gap-5 text-sm font-medium text-slate-700 dark:text-slate-300">
            <Link to="/courses" className="hover:text-emerald-700 dark:hover:text-emerald-400">
              Courses
            </Link>
            <Link to="/courses?sort=popular" className="hover:text-emerald-700 dark:hover:text-emerald-400">
              Trending Skill
            </Link>
            <Link to="/learn/lesson-1" className="hover:text-emerald-700 dark:hover:text-emerald-400">
              Video Lab
            </Link>
          </nav>
        </div>

        <form onSubmit={handleSearch} className="flex-1 max-w-md hidden sm:flex items-center relative">
          <Search size={16} className="absolute left-3 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses, skills, instructors..."
            className="w-full pl-9 pr-4 py-1.5 rounded-full text-sm bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </form>

        <div className="flex items-center gap-2">
          <Link
            to="/courses"
            aria-label="Cart"
            className="relative p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900"
          >
            <ShoppingCart size={19} />
            {cart.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-emerald-600 text-white text-[10px] flex items-center justify-center font-bold">
                {cart.length}
              </span>
            )}
          </Link>

          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900"
          >
            {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
          </button>

          <button
            onClick={() => setLanguage(language === 'EN' ? 'UR' : 'EN')}
            aria-label="Switch language"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold"
          >
            <Globe size={15} />
            {language}
          </button>
        </div>
      </div>
    </header>
  );
};
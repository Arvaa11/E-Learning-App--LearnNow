import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, Moon, Sun, Globe, GraduationCap, Menu, X } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme, language, setLanguage } = useAppStore();
  const [query, setQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
  }, [location.pathname, location.hash]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setMobileSearchOpen(false);
    setMobileMenuOpen(false);
    navigate(trimmed ? `/courses?q=${encodeURIComponent(trimmed)}` : '/courses');
  };

  const handleTrendingClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    if (location.pathname === '/') {
      document
        .getElementById('trending-skills')
        ?.scrollIntoView({ behavior: 'smooth' });
      window.history.replaceState(null, '', '/#trending-skills');
    } else {
      navigate('/', { state: { scrollTo: 'trending-skills' } });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-950/90 backdrop-blur border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-4 lg:gap-6 min-w-0">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-bold text-lg sm:text-xl tracking-tight text-[#062c22] dark:text-emerald-400 shrink-0"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#062c22] text-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-400 shadow-sm">
              <GraduationCap size={18} />
            </span>
            <span>LearnNow</span>
          </Link>

          <nav className="hidden md:flex items-center gap-5 text-sm font-medium text-slate-700 dark:text-slate-300">
            <Link
              to="/courses"
              className="whitespace-nowrap hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
            >
              Courses
            </Link>
            <a
              href="/#trending-skills"
              onClick={handleTrendingClick}
              className="whitespace-nowrap hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
            >
              Trending Skill
            </a>
          </nav>
        </div>

        {/* Desktop & tablet search */}
        <form
          onSubmit={handleSearch}
          className="hidden sm:flex flex-1 max-w-md items-center relative"
        >
          <Search
            size={16}
            className="absolute left-3 text-slate-400 pointer-events-none"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses, skills, instructors..."
            aria-label="Search courses, skills, instructors"
            className="w-full pl-9 pr-4 py-1.5 rounded-full text-sm bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </form>

        {/* Actions */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileSearchOpen((prev) => !prev);
              setMobileMenuOpen(false);
            }}
            aria-expanded={mobileSearchOpen}
            aria-label="Toggle search"
            className="sm:hidden p-2 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900"
          >
            <Search size={19} />
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900"
          >
            {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
          </button>

          <button
            type="button"
            onClick={() => setLanguage(language === 'EN' ? 'UR' : 'EN')}
            aria-label="Switch language"
            className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900"
          >
            <Globe size={15} />
            <span>{language}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen((prev) => !prev);
              setMobileSearchOpen(false);
            }}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label="Toggle navigation menu"
            className="md:hidden p-2 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Expandable mobile search bar */}
      {mobileSearchOpen && (
        <div className="sm:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2.5">
          <form onSubmit={handleSearch} className="relative flex items-center">
            <Search
              size={16}
              className="absolute left-3 text-slate-400 pointer-events-none"
            />
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search courses, skills, instructors..."
              aria-label="Search courses, skills, instructors"
              className="w-full pl-9 pr-4 py-2 rounded-full text-sm bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </form>
        </div>
      )}

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-3 flex flex-col gap-1 text-sm font-medium text-slate-700 dark:text-slate-300"
        >
          <Link
            to="/courses"
            onClick={() => setMobileMenuOpen(false)}
            className="px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-emerald-700 dark:hover:text-emerald-400"
          >
            Courses
          </Link>
          <a
            href="/#trending-skills"
            onClick={handleTrendingClick}
            className="px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-emerald-700 dark:hover:text-emerald-400"
          >
            Trending Skill
          </a>
        </nav>
      )}
    </header>
  );
};
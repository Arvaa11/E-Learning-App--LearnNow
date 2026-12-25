import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="relative bg-[#041d17] text-emerald-100 pt-16 pb-10 px-6 mt-20 border-t border-emerald-800/40">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Newsletter Card */}
        <div className="rounded-3xl bg-gradient-to-r from-[#062c22] via-emerald-950 to-[#062c22] border border-emerald-600/35 p-6 sm:p-9 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300 mb-1">
              <Sparkles size={14} /> Weekly Digest
            </span>
            <h3 className="font-display text-2xl font-bold text-white">
              Get curated AI & engineering notes every Friday.
            </h3>
            <p className="text-sm text-emerald-200/80 mt-1">
              No spam—just high-signal roadmaps, benchmarks, and cohort seats.
            </p>
          </div>

          {subscribed ? (
            <div className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-sm font-semibold">
              <CheckCircle2 size={18} /> Subscribed! Check your inbox soon.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex w-full lg:w-auto gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="flex-1 lg:w-64 px-4 py-3 rounded-xl bg-slate-950/80 border border-emerald-700/50 text-sm text-white placeholder:text-emerald-300/40 focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-sm font-bold transition"
              >
                Join <ArrowRight size={16} />
              </button>
            </form>
          )}
        </div>

        {/* Columns */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 text-sm">
          <div className="space-y-3">
            <div className="font-display text-white font-bold text-2xl tracking-tight">LearnForge</div>
            <p className="text-emerald-200/75 leading-relaxed">
              Practical AI, frontend architecture, and career programs built for measurable mastery.
            </p>
          </div>
          <div>
            <div className="text-white font-bold uppercase tracking-wider text-xs mb-4">Platform</div>
            <ul className="space-y-2.5 text-emerald-200/80">
              <li><Link to="/courses" className="hover:text-white transition">All Courses</Link></li>
              <li><Link to="/learn/lesson-1" className="hover:text-white transition">Video Lab</Link></li>
              <li><Link to="/quiz" className="hover:text-white transition">Interactive Quiz</Link></li>
            </ul>
          </div>
          <div>
            <div className="text-white font-bold uppercase tracking-wider text-xs mb-4">Categories</div>
            <ul className="space-y-2.5 text-emerald-200/80">
              <li><Link to="/courses?category=AI+%26+ML" className="hover:text-white transition">AI & ML</Link></li>
              <li><Link to="/courses?category=Web+Dev" className="hover:text-white transition">Web Development</Link></li>
              <li><Link to="/courses?category=Data+Science" className="hover:text-white transition">Data Science</Link></li>
            </ul>
          </div>
          <div>
            <div className="text-white font-bold uppercase tracking-wider text-xs mb-4">Architecture</div>
            <p className="text-emerald-200/70 leading-relaxed">
              React + Vite, TypeScript, Tailwind CSS, Zustand, TanStack Query & Framer Motion.
            </p>
          </div>
        </div>

        <div className="pt-6 border-t border-emerald-900/70 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-emerald-300/70">
          <span>© 2026 LearnForge. All rights reserved.</span>
          <div className="flex gap-5">
            <Link to="/courses" className="hover:text-white">Terms</Link>
            <Link to="/courses" className="hover:text-white">Privacy</Link>
            <Link to="/quiz" className="hover:text-white">Assessments</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

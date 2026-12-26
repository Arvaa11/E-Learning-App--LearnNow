import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ChevronDown,
  CheckCircle2,
  Star,
  Users,
  Clock,
  Globe,
  UserCheck,
  Sparkles,
  TrendingUp,
  ShoppingCart,
  PlayCircle,
  Award,
  Layers,
  Wrench,
  BookOpen,
  Quote,
  HelpCircle,
} from 'lucide-react';
import { MOCK_COURSES } from '../api/coursesApi';
import { useAppStore } from '../store/useAppStore';
import { CourseCard } from '../components/CourseCard';

const CATEGORY_SKILLS: Record<string, string[]> = {
  'AI & ML': [
    'Prompt Engineering & Tool Calling',
    'RAG Architecture & Evaluation',
    'Agentic Workflow Design',
    'Latency & Cost Optimization',
  ],
  'Web Dev': [
    'Component Architecture & State',
    'Type-Safe API Contracts',
    'Performance Profiling & Caching',
    'Accessible UI Engineering',
  ],
  'Data Science': [
    'Exploratory Data Analysis',
    'Statistical Hypothesis Testing',
    'Feature Pipelines & Metrics',
    'Executive Data Storytelling',
  ],
  'UI/UX Design': [
    'Design Token Systems',
    'Wireframing & Prototyping',
    'WCAG Contrast & Typography',
    'Usability Audit Frameworks',
  ],
  Business: [
    'Product Discovery & Roadmapping',
    'Unit Economics & Pricing',
    'Go-To-Market Experimentation',
    'Stakeholder Decision Memoing',
  ],
};

const CATEGORY_TOOLS: Record<string, string[]> = {
  'AI & ML': ['Python', 'OpenAI / Gemini APIs', 'Vector Databases', 'Eval Harnesses'],
  'Web Dev': ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS'],
  'Data Science': ['Python', 'Pandas', 'SQL', 'Jupyter'],
  'UI/UX Design': ['Figma', 'Storybook', 'Design Tokens', 'Lighthouse'],
  Business: ['Notion', 'SQL Dashboards', 'A/B Calculators', 'Loom'],
};

const COURSE_TESTIMONIALS = [
  {
    name: 'Bilal Ahmed',
    role: 'Senior Software Engineer',
    rating: '5.0',
    quote:
      'The weekly breakdown and practical labs made it easy to apply every concept straight to our production codebase.',
  },
  {
    name: 'Hina Siddiqui',
    role: 'Product Manager',
    rating: '4.9',
    quote:
      'Clear structure, zero fluff, and realistic trade-offs. I finished the modules over two weekends and felt immediately sharper.',
  },
  {
    name: 'Omar Farooq',
    role: 'Full-Stack Developer',
    rating: '5.0',
    quote:
      'Having concise lectures paired with concrete outcomes gave me the confidence to ship our new architecture on schedule.',
  },
];

const COURSE_FAQS = [
  {
    question: 'Do I need prior experience before enrolling?',
    answer:
      'Check the Level badge at the top of the page. Beginners can start with foundational weeks, while intermediate tracks assume basic familiarity with the core tools listed above.',
  },
  {
    question: 'How long do I have access to the course materials?',
    answer:
      'Once enrolled, you get ongoing access to the syllabus structure, notes, and future curriculum updates on both desktop and mobile.',
  },
  {
    question: 'Are projects and quizzes included?',
    answer:
      'Yes. Each track includes hands-on labs, structured weekly modules, and review checkpoints so you can verify your understanding as you go.',
  },
  {
    question: 'Can I switch between courses or browse the full catalog anytime?',
    answer:
      'Yes—use the breadcrumb links or "Browse full catalog" below to explore other tracks, filter by rating or price, and compare syllabi.',
  },
];

export const CourseDetailPage: React.FC = () => {
  const { courseId } = useParams();
  const addToCart = useAppStore((s) => s.addToCart);
  const language = useAppStore((s) => s.language);
  const [openWeek, setOpenWeek] = useState<number | null>(1);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [imgError, setImgError] = useState(false);

  const course = useMemo(
    () => MOCK_COURSES.find((c) => c.id === courseId) ?? MOCK_COURSES[0],
    [courseId]
  );

  // Set your hero image URL here (falls back to course.image if left empty)
  const heroImageSrc = useMemo(() => {
    const customHeroByCategory: Record<string, string> = {
      'AI & ML': '',
      'Web Dev': '',
      'Data Science': '',
      'UI/UX Design': '',
      Business: '',
    };
    return customHeroByCategory[course.category] || course.image || '';
  }, [course.category, course.image]);

  useEffect(() => {
    setImgError(false);
  }, [course.id, heroImageSrc]);

  const [isEnrolled, setIsEnrolled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(`learnnow_enrolled_${course.id}`) === 'true';
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setIsEnrolled(window.localStorage.getItem(`learnnow_enrolled_${course.id}`) === 'true');
  }, [course.id]);

  const handleEnrollForFree = () => {
    addToCart(course);
    setIsEnrolled(true);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(`learnnow_enrolled_${course.id}`, 'true');
    }
  };

  const related = useMemo(
    () => MOCK_COURSES.filter((c) => c.id !== course.id).slice(0, 3),
    [course.id]
  );

  const totalLectures = useMemo(
    () => course.curriculum.reduce((sum, w) => sum + w.lectures, 0),
    [course.curriculum]
  );

  const updatedLabel = useMemo(() => {
    const parsed = new Date(course.createdAt);
    if (Number.isNaN(parsed.getTime())) return 'Updated recently';
    return `Updated ${parsed.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`;
  }, [course.createdAt]);

  const languageLabel = language === 'UR' ? 'Urdu / English' : 'English';

  const skillsToLearn = useMemo(
    () =>
      course.tags?.length
        ? course.tags
        : CATEGORY_SKILLS[course.category] ?? CATEGORY_SKILLS['AI & ML'],
    [course.category, course.tags]
  );

  const toolsToLearn = useMemo(
    () => CATEGORY_TOOLS[course.category] ?? CATEGORY_TOOLS['AI & ML'],
    [course.category]
  );

  const includedPerks = [
    `${course.duration} structured cohort pacing`,
    `${totalLectures} HD video lectures with transcripts`,
    'Timestamped notes saved to your browser',
    'Hands-on project labs & evaluation checks',
    'Timed interactive quizzes with review mode',
    'Certificate of completion & lifetime updates',
  ];

  const detailsToKnow = [
    { label: 'Level', value: course.level },
    { label: 'Category', value: `${course.category} • ${course.subfield}` },
    { label: 'Duration', value: course.duration },
    { label: 'Author', value: course.instructor },
    { label: 'Last Update', value: updatedLabel },
    { label: 'Language', value: languageLabel },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen overflow-x-clip bg-gradient-to-b from-emerald-50/70 via-white to-slate-50 dark:from-[#071a2b] dark:via-[#071a2b] dark:to-[#0c243b]"
    >
      {/* Compact, High-Craft Course Hero */}
      <section className="relative overflow-hidden border-b border-emerald-900/10 dark:border-[#183a59] bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-emerald-100/80 via-white to-teal-50/70 dark:from-[#0c243b] dark:via-[#071a2b] dark:to-[#071a2b] py-6 sm:py-10 px-4 sm:px-6">
        <div className="pointer-events-none absolute -top-20 right-10 h-72 w-full max-w-[18rem] bg-emerald-300/30 dark:bg-emerald-500/10 blur-3xl" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch relative">
          {/* Left Side Card with Heading & Description */}
          <div className="lg:col-span-8 min-w-0 rounded-none bg-white/95 dark:bg-[#0c243b] border border-emerald-900/10 dark:border-[#183a59] p-5 sm:p-8 shadow-sm flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
                <Link to="/courses" className="text-emerald-800 dark:text-emerald-300 hover:underline">
                  Courses
                </Link>
                <span className="text-slate-400">/</span>
                <Link
                  to={`/courses?category=${encodeURIComponent(course.category)}`}
                  className="text-emerald-800 dark:text-emerald-300 hover:underline"
                >
                  {course.category}
                </Link>
                <span className="text-slate-400">/</span>
                <span className="text-slate-500 dark:text-slate-400 truncate">{course.subfield}</span>
              </div>

              <h1 className="font-display text-2xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-slate-900 dark:text-white leading-[1.1] break-words">
                {course.title}
              </h1>

              <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-[1.05rem] leading-relaxed">
                {course.description}
              </p>

              {/* Stats + Qualities Row */}
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-none bg-emerald-50/70 dark:bg-[#071a2b] border border-emerald-900/10 dark:border-[#183a59] font-bold text-slate-900 dark:text-white">
                  <Users size={14} className="text-emerald-700 dark:text-emerald-400 shrink-0" />
                  {course.learners.toLocaleString()} learners
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-none bg-emerald-50/70 dark:bg-[#071a2b] border border-emerald-900/10 dark:border-[#183a59] font-bold text-slate-900 dark:text-white">
                  <Star size={14} className="fill-amber-400 text-amber-400 shrink-0" />
                  {course.rating.toFixed(1)} rating
                </span>
                {course.isBestSeller && (
                  <span className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-none bg-amber-100 text-amber-950 font-bold border border-amber-200/80">
                    <Sparkles size={13} className="shrink-0" /> Best Seller
                  </span>
                )}
                {course.isTrending && (
                  <span className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-none bg-emerald-100 text-emerald-950 font-bold border border-emerald-200/80">
                    <TrendingUp size={13} className="shrink-0" /> Trending Now
                  </span>
                )}
              </div>
            </div>

            {/* Stacked Metadata Lines (Next Line Each) */}
            <div className="rounded-none bg-slate-50/90 dark:bg-[#071a2b] border border-emerald-900/10 dark:border-[#183a59] px-3.5 sm:px-4 py-3 space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
              <div className="flex items-center gap-2 min-w-0">
                <UserCheck size={15} className="text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span className="truncate">
                  <strong className="text-slate-900 dark:text-white">Author:</strong> {course.instructor}
                </span>
              </div>
              <div className="flex items-center gap-2 min-w-0">
                <Clock size={15} className="text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span className="truncate">
                  <strong className="text-slate-900 dark:text-white">{updatedLabel}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2 min-w-0">
                <Globe size={15} className="text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span className="truncate">
                  <strong className="text-slate-900 dark:text-white">Language:</strong> {languageLabel}
                </span>
              </div>
            </div>
          </div>

          {/* Compact Framed Enrollment Card */}
          <aside className="lg:col-span-4 min-w-0 rounded-none bg-white dark:bg-[#0c243b] border border-emerald-900/15 dark:border-[#183a59] shadow-xl shadow-emerald-950/5 overflow-hidden flex flex-col justify-between lg:sticky lg:top-20 lg:self-start">
            <div className="relative h-44 sm:h-48 overflow-hidden bg-slate-900">
              {heroImageSrc && !imgError ? (
                <img
                  src={heroImageSrc}
                  alt={course.title}
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover rounded-none"
                />
              ) : (
                <div className="w-full h-full bg-slate-900 rounded-none" />
              )}
              <span className="absolute top-3 left-3 px-3 py-1 rounded-none bg-white/95 text-[#062c22] text-xs font-bold shadow">
                {course.level}
              </span>
            </div>
            <div className="p-4 sm:p-5 space-y-3 flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                      ${course.price}
                    </span>
                    <span className="text-sm line-through text-slate-400">
                      ${course.originalPrice}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    {course.duration}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                  {course.description}
                </p>
              </div>

              <div className="pt-1 space-y-2.5">
                <button
                  type="button"
                  onClick={handleEnrollForFree}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-none bg-[#062c22] hover:bg-emerald-800 text-white font-bold text-sm transition shadow-md"
                >
                  <ShoppingCart size={16} /> {isEnrolled ? 'Enrolled for free' : 'Enroll for free'}
                </button>

                {isEnrolled && (
                  <Link
                    to={`/learn/w1-d1?course=${encodeURIComponent(course.id)}`}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-none bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition shadow-md"
                  >
                    <PlayCircle size={16} /> Start learning
                  </Link>
                )}
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Main Content Sections */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6 sm:space-y-10">
        {/* What You Will Learn */}
        <div className="min-w-0 rounded-none bg-white dark:bg-[#0c243b] border border-slate-200/90 dark:border-[#183a59] p-5 sm:p-8 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-400 mb-1.5">
            <Award size={15} /> Learning Outcomes
          </div>
          <h2 className="font-display text-xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-4 sm:mb-5">
            What you will learn
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
            {course.outcomes.map((item) => (
              <div
                key={item}
                className="p-3.5 sm:p-4 rounded-none bg-emerald-50/50 dark:bg-[#071a2b] border border-emerald-900/10 dark:border-[#183a59] flex items-start gap-3"
              >
                <CheckCircle2 className="text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" size={18} />
                <span className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-snug">
                  {item}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Skills You Will Learn */}
        <div className="min-w-0 rounded-none bg-white dark:bg-[#0c243b] border border-slate-200/90 dark:border-[#183a59] p-5 sm:p-8 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-400 mb-1.5">
            <Sparkles size={15} /> Core Competencies
          </div>
          <h2 className="font-display text-xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-4 sm:mb-5">
            Skills you will learn
          </h2>
          <div className="flex flex-wrap gap-2 sm:gap-2.5">
            {skillsToLearn.map((skill) => (
              <span
                key={skill}
                className="px-3.5 sm:px-4 py-2 rounded-none bg-emerald-50 dark:bg-[#071a2b] text-emerald-900 dark:text-emerald-200 border border-emerald-900/10 dark:border-[#183a59] text-xs sm:text-sm font-semibold"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Tools You Will Learn */}
        <div className="min-w-0 rounded-none bg-white dark:bg-[#0c243b] border border-slate-200/90 dark:border-[#183a59] p-5 sm:p-8 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-400 mb-1.5">
            <Wrench size={15} /> Stack &amp; Labs
          </div>
          <h2 className="font-display text-xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-4 sm:mb-5">
            Tools you will learn
          </h2>
          <div className="no-scrollbar -mx-4 px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 flex lg:grid lg:grid-cols-4 gap-3 sm:gap-3.5 overflow-x-auto lg:overflow-visible snap-x snap-mandatory lg:snap-none pb-2 lg:pb-0">
            {toolsToLearn.map((tool) => (
              <div
                key={tool}
                className="w-[68vw] max-w-[15rem] lg:w-auto lg:max-w-none shrink-0 lg:shrink snap-start rounded-none border border-slate-200/80 dark:border-[#183a59] bg-slate-50/80 dark:bg-[#071a2b] p-3.5 sm:p-4 flex items-center gap-3"
              >
                <span className="h-2.5 w-2.5 bg-emerald-600 shrink-0" />
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate">{tool}</span>
              </div>
            ))}
          </div>
        </div>

        {/* This Course Includes */}
        <div className="min-w-0 rounded-none bg-white dark:bg-[#0c243b] border border-slate-200/90 dark:border-[#183a59] p-5 sm:p-8 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-400 mb-1.5">
            <Layers size={15} /> Program Package
          </div>
          <h2 className="font-display text-xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-4 sm:mb-5">
            This course includes
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-3.5">
            {includedPerks.map((perk) => (
              <div
                key={perk}
                className="rounded-none border border-slate-200/80 dark:border-[#183a59] bg-slate-50/80 dark:bg-[#071a2b] p-3.5 sm:p-4 flex items-center gap-3"
              >
                <span className="h-2.5 w-2.5 bg-emerald-500 shrink-0" />
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{perk}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Course Content Weekly Syllabus */}
        <div className="min-w-0 rounded-none bg-white dark:bg-[#0c243b] border border-slate-200/90 dark:border-[#183a59] p-5 sm:p-8 shadow-sm">
          <div className="flex flex-wrap items-end justify-between gap-2 sm:gap-4 mb-4 sm:mb-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-400">
                Syllabus Breakdown
              </span>
              <h2 className="font-display text-xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
                Course content
              </h2>
            </div>
            <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
              {course.curriculum.length} weeks • {totalLectures} lectures
            </p>
          </div>

          <div className="space-y-3 sm:space-y-3.5">
            {course.curriculum.map((week, idx) => {
              const isOpen = openWeek === week.week;
              return (
                <div
                  key={week.week}
                  className="rounded-none border border-emerald-900/10 dark:border-[#183a59] bg-gradient-to-r from-emerald-50/40 to-white dark:from-[#071a2b] dark:to-[#071a2b] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenWeek(isOpen ? null : week.week)}
                    aria-expanded={isOpen}
                    className="w-full px-4 sm:px-5 py-3.5 sm:py-4 flex items-center justify-between gap-3 sm:gap-4 text-left hover:bg-emerald-50/60 dark:hover:bg-[#0c243b]/80 transition"
                  >
                    <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0">
                      <span className="h-9 w-9 sm:h-10 sm:w-10 rounded-none bg-[#062c22] text-emerald-300 font-bold text-xs sm:text-sm flex items-center justify-center shrink-0">
                        W{week.week}
                      </span>
                      <div className="min-w-0">
                        <div className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                          Week {week.week}: {week.title}
                        </div>
                        <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span>{week.totalTime} duration</span>
                          <span>•</span>
                          <span>{week.lectures} lectures</span>
                          {idx < course.curriculum.length - 1 && (
                            <>
                              <span>•</span>
                              <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                                Unlocks Week {week.week + 1}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <ChevronDown
                      className={`text-slate-500 transition-transform shrink-0 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-4 sm:px-5 pb-4 pt-3 border-t border-slate-100 dark:border-[#183a59] space-y-2 bg-white dark:bg-[#071a2b]">
                      {week.days.map((d) => (
                        <div
                          key={d.day}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2 rounded-none px-3.5 sm:px-4 py-2.5 bg-slate-50 dark:bg-[#0c243b] text-xs sm:text-sm"
                        >
                          <span className="text-slate-700 dark:text-slate-200 min-w-0">
                            <strong className="text-emerald-800 dark:text-emerald-400">{d.day}:</strong>{' '}
                            {d.topic}
                          </span>
                          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 shrink-0">
                            {d.duration}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Details to Know */}
        <div className="min-w-0 rounded-none bg-white dark:bg-[#0c243b] border border-slate-200/90 dark:border-[#183a59] p-5 sm:p-8 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-400 mb-1.5">
            <BookOpen size={15} /> Course Overview
          </div>
          <h2 className="font-display text-xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-4 sm:mb-5">
            Details to know
          </h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {detailsToKnow.map((row) => (
              <div
                key={row.label}
                className="rounded-none border border-slate-200/80 dark:border-[#183a59] bg-slate-50/80 dark:bg-[#071a2b] p-3.5 sm:p-4 min-w-0"
              >
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {row.label}
                </dt>
                <dd className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white mt-1 break-words">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Testimonials */}
        <div className="min-w-0 rounded-none bg-white dark:bg-[#0c243b] border border-slate-200/90 dark:border-[#183a59] p-5 sm:p-8 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-400 mb-1.5">
            <Quote size={15} /> Learner Reviews
          </div>
          <h2 className="font-display text-xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-4 sm:mb-5">
            Testimonials
          </h2>
          <div className="no-scrollbar -mx-4 px-4 sm:-mx-6 sm:px-6 md:mx-0 md:px-0 flex md:grid md:grid-cols-3 gap-4 sm:gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory md:snap-none pb-2 md:pb-0">
            {COURSE_TESTIMONIALS.map((item) => (
              <blockquote
                key={item.name}
                className="w-[84vw] max-w-[22rem] md:w-auto md:max-w-none shrink-0 md:shrink snap-start rounded-none border border-slate-200/80 dark:border-[#183a59] bg-slate-50/80 dark:bg-[#071a2b] p-4 sm:p-5 flex flex-col justify-between gap-4 min-w-0"
              >
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  “{item.quote}”
                </p>
                <footer className="pt-3 border-t border-slate-200/70 dark:border-[#183a59] flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 dark:text-white truncate">{item.name}</div>
                    <div className="text-xs text-emerald-700 dark:text-emerald-400 truncate">{item.role}</div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-800 dark:text-slate-200 shrink-0">
                    <Star size={13} className="fill-amber-400 text-amber-400" />
                    {item.rating}
                  </span>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>

        {/* Frequently Asked Questions */}
        <div className="min-w-0 rounded-none bg-white dark:bg-[#0c243b] border border-slate-200/90 dark:border-[#183a59] p-5 sm:p-8 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-400 mb-1.5">
            <HelpCircle size={15} /> Support &amp; Enrollment
          </div>
          <h2 className="font-display text-xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-4 sm:mb-5">
            Frequently asked questions
          </h2>
          <div className="space-y-2.5 sm:space-y-3">
            {COURSE_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.question}
                  className="rounded-none border border-slate-200/80 dark:border-[#183a59] bg-slate-50/80 dark:bg-[#071a2b] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-4 sm:px-5 py-3.5 sm:py-4 flex items-center justify-between gap-3 sm:gap-4 text-left hover:bg-emerald-50/60 dark:hover:bg-[#0c243b]/70 transition"
                  >
                    <span className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`text-slate-500 transition-transform shrink-0 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 sm:px-5 pb-4 pt-2 border-t border-slate-200/70 dark:border-[#183a59] text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* More Courses */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4 mb-4 sm:mb-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-400">
                Keep Exploring
              </span>
              <h2 className="font-display text-xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
                More courses
              </h2>
            </div>
            <Link
              to="/courses"
              className="text-sm font-bold text-emerald-800 dark:text-emerald-300 hover:underline"
            >
              Browse full catalog
            </Link>
          </div>
          <div className="no-scrollbar -mx-4 px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 flex lg:grid lg:grid-cols-3 gap-4 sm:gap-7 overflow-x-auto lg:overflow-visible snap-x snap-mandatory lg:snap-none pb-2 lg:pb-0">
            {related.map((c) => (
              <div
                key={c.id}
                className="w-[82vw] max-w-[20rem] lg:w-auto lg:max-w-none shrink-0 lg:shrink snap-start min-w-0"
              >
                <CourseCard course={c} />
              </div>
            ))}
          </div>
        </div>
      </section>
    </motion.div>
  );
};
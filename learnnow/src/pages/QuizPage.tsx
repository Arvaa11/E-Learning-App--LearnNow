import React, { useEffect, useState } from 'react';
import type { QuizQuestion } from '../types';

const SAMPLE_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    question: 'Which hook is used in TanStack Query for infinite scrolling?',
    options: ['useQuery', 'useInfiniteQuery', 'useMutation', 'useQueries'],
    correctIndex: 1,
    explanation: 'useInfiniteQuery manages paginated/infinite lists with getNextPageParam.',
  },
  {
    id: 'q2',
    question: 'Which React feature lets you code-split components at the route level?',
    options: ['useMemo', 'useRef', 'React.lazy + Suspense', 'useCallback'],
    correctIndex: 2,
    explanation: 'React.lazy dynamically imports components, wrapped in Suspense for fallbacks.',
  },
];

export const QuizPage: React.FC = () => {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [timeLeft, setTimeLeft] = useState(60);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (submitted) return;
    if (timeLeft <= 0) {
      setSubmitted(true);
      return;
    }
    const id = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [timeLeft, submitted]);

  const results = SAMPLE_QUESTIONS.reduce(
    (acc, q) => {
      if (answers[q.id] === undefined) acc.skipped += 1;
      else if (answers[q.id] === q.correctIndex) acc.correct += 1;
      else acc.wrong += 1;
      return acc;
    },
    { correct: 0, wrong: 0, skipped: 0 }
  );

  const handleRetake = () => {
    setAnswers({});
    setTimeLeft(60);
    setSubmitted(false);
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Frontend Assessment Quiz</h1>
        <span className="px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300 font-mono text-sm">
          {timeLeft}s left
        </span>
      </div>

      {submitted && (
        <div className="mb-8 p-5 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex gap-6 text-sm">
            <span className="text-emerald-600 font-semibold">Correct: {results.correct}</span>
            <span className="text-red-600 font-semibold">Wrong: {results.wrong}</span>
            <span className="text-slate-500 font-semibold">Skipped: {results.skipped}</span>
          </div>
          <button onClick={handleRetake} className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-sm font-medium">
            Retake Quiz
          </button>
        </div>
      )}

      <div className="space-y-6">
        {SAMPLE_QUESTIONS.map((q, idx) => (
          <div key={q.id} className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <p className="font-medium mb-4">{idx + 1}. {q.question}</p>
            <div className="space-y-2">
              {q.options.map((opt, optIdx) => {
                const selected = answers[q.id] === optIdx;
                const isCorrect = optIdx === q.correctIndex;
                let style = 'border-slate-200 dark:border-slate-700';
                if (submitted) {
                  if (isCorrect) style = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50';
                  else if (selected) style = 'border-red-500 bg-red-50 dark:bg-red-950/50';
                } else if (selected) {
                  style = 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40';
                }
                return (
                  <button
                    key={opt}
                    disabled={submitted}
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                    className={`w-full text-left px-4 py-2.5 rounded-xl border text-sm transition ${style}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {submitted && (
              <p className="mt-3 text-xs text-slate-600 dark:text-slate-400">
                Explanation: {q.explanation}
              </p>
            )}
          </div>
        ))}
      </div>

      {!submitted && (
        <button
          onClick={() => setSubmitted(true)}
          className="mt-8 w-full py-3 rounded-xl bg-emerald-700 text-white font-semibold hover:bg-emerald-800"
        >
          Submit Quiz
        </button>
      )}
    </div>
  );
};

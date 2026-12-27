import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Clock, HelpCircle, PlayCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Quiz, QuizAttempt } from '../types/database';

export function QuizzesPage() {
  const { user } = useAuth();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data: qData } = await supabase
        .from('quizzes')
        .select('*, subjects(name, slug), chapters(title, chapter_number)')
        .eq('is_published', true)
        .order('created_at', { ascending: false });

      if (qData) setQuizzes(qData as Quiz[]);

      if (user) {
        const { data: aData } = await supabase
          .from('quiz_attempts')
          .select('*, quizzes(title)')
          .eq('user_id', user.id)
          .order('completed_at', { ascending: false })
          .limit(10);
        if (aData) setAttempts(aData as QuizAttempt[]);
      }
      setLoading(false);
    }
    load();
  }, [user]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Class 9 MCQ Quizzes</h1>
        <p className="mt-2 text-sm text-slate-600">
          Test your knowledge chapter by chapter with timed quizzes, server-verified scoring, and instant answer explanations.
        </p>
      </div>

      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-44 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {quizzes.map((quiz) => (
            <div
              key={quiz.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-indigo-600 uppercase tracking-wider">
                    {quiz.subjects?.name || 'Class 9'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <Clock className="h-3.5 w-3.5" /> {quiz.time_limit_minutes}m
                  </span>
                </div>
                <h2 className="mt-3 text-xl font-bold text-slate-900">{quiz.title}</h2>
                {quiz.chapters && (
                  <p className="mt-1 text-xs text-slate-500">
                    Chapter {quiz.chapters.chapter_number}: {quiz.chapters.title}
                  </p>
                )}
                <p className="mt-2 text-sm text-slate-600">{quiz.description}</p>
              </div>

              <div className="mt-6 flex items-center justify-between pt-4 border-t border-slate-100">
                <span className="text-xs font-medium text-slate-500">
                  Pass score: {quiz.passing_score}%
                </span>
                <Link
                  to={`/quizzes/${quiz.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  <PlayCircle className="h-4 w-4" />
                  Start Quiz
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {user && attempts.length > 0 && (
        <section className="mt-14">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Award className="h-5 w-5 text-amber-500" />
            Your Recent Quiz Attempts
          </h2>
          <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Quiz</th>
                  <th className="px-4 py-3">Score</th>
                  <th className="px-4 py-3">Percentage</th>
                  <th className="px-4 py-3">Result</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {attempts.map((a) => (
                  <tr key={a.id}>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {a.quizzes?.title || 'Quiz'}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {a.score} / {a.total_marks}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{a.percentage}%</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          a.passed
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {a.passed ? 'Passed' : 'Needs Review'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {new Date(a.completed_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {!loading && quizzes.length === 0 && (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <HelpCircle className="mx-auto h-10 w-10 text-slate-400" />
          <p className="mt-2 text-sm text-slate-500">No quizzes available yet.</p>
        </div>
      )}
    </div>
  );
}

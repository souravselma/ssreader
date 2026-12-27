import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { PublicQuizQuestion, Quiz, QuizSubmissionResult } from '../types/database';

export function QuizPlayPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<PublicQuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<QuizSubmissionResult | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    async function load() {
      if (!id) return;
      const { data: qData, error: qErr } = await supabase
        .from('quizzes')
        .select('*, subjects(name, slug)')
        .eq('id', id)
        .single();

      if (qErr || !qData) {
        setErrorMsg('Quiz not found.');
        setLoading(false);
        return;
      }

      setQuiz(qData as Quiz);
      setSecondsLeft((qData.time_limit_minutes || 15) * 60);

      const { data: quesData, error: quesErr } = await supabase.rpc(
        'get_quiz_questions_public',
        { p_quiz_id: id }
      );

      if (quesErr) {
        setErrorMsg(quesErr.message);
      } else if (quesData) {
        setQuestions(quesData as PublicQuizQuestion[]);
      }
      setLoading(false);
    }
    load();
  }, [id]);

  useEffect(() => {
    if (!quiz || result || secondsLeft <= 0) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [quiz, result, secondsLeft]);

  const handleSelect = (questionId: string, optionIndex: number) => {
    if (result) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleSubmit = async () => {
    if (!id) return;
    if (!user) {
      setErrorMsg('Please sign in as a student to submit your quiz and save your score.');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');

    const { data, error } = await supabase.rpc('submit_quiz_attempt', {
      p_quiz_id: id,
      p_answers: answers,
    });

    if (error) {
      setErrorMsg(error.message);
    } else if (data) {
      setResult(data as QuizSubmissionResult);
    }
    setSubmitting(false);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Quiz not found</h1>
        <Link to="/quizzes" className="mt-4 inline-block text-indigo-600 hover:underline">
          Back to Quizzes
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/quizzes"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Quizzes
      </Link>

      <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            {quiz.subjects?.name}
          </span>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">{quiz.title}</h1>
          <p className="mt-1 text-sm text-slate-600">{quiz.description}</p>
        </div>
        {!result && (
          <div className="inline-flex items-center gap-2 rounded-xl bg-indigo-50 px-4 py-2.5 text-sm font-bold text-indigo-700 shrink-0">
            <Clock className="h-4 w-4" />
            {formatTime(secondsLeft)}
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 flex items-center justify-between">
          <span>{errorMsg}</span>
          {!user && (
            <Link to="/auth" className="font-semibold underline">
              Sign in to submit
            </Link>
          )}
        </div>
      )}

      {/* Result Summary */}
      {result && (
        <div
          className={`mt-6 rounded-2xl border p-6 ${
            result.passed
              ? 'border-emerald-200 bg-emerald-50/70'
              : 'border-amber-200 bg-amber-50/70'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                {result.passed ? 'Congratulations! You Passed!' : 'Keep Practicing!'}
              </h2>
              <p className="mt-1 text-sm text-slate-700">
                Score: <strong>{result.score}</strong> / {result.total_marks} ({result.percentage}%) • Passing mark: {result.passing_score}%
              </p>
            </div>
            <button
              onClick={() => {
                setResult(null);
                setAnswers({});
                setSecondsLeft(quiz.time_limit_minutes * 60);
              }}
              className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-800 border border-slate-200 hover:bg-slate-50"
            >
              Retake Quiz
            </button>
          </div>
        </div>
      )}

      {/* Questions or Answer Review */}
      <div className="mt-6 space-y-5">
        {result
          ? result.review.map((item, idx) => (
              <div
                key={item.question_id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold text-slate-900">
                    Q{idx + 1}. {item.question_text}
                  </h3>
                  {item.is_correct ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full shrink-0">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Correct
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full shrink-0">
                      <XCircle className="h-3.5 w-3.5" /> Incorrect
                    </span>
                  )}
                </div>

                <div className="mt-4 space-y-2">
                  {item.options.map((opt, optIdx) => {
                    const isCorrectOpt = optIdx === item.correct_option_index;
                    const isSelectedOpt = optIdx === item.selected_index;
                    let cls = 'border-slate-200 bg-slate-50 text-slate-700';
                    if (isCorrectOpt) {
                      cls = 'border-emerald-400 bg-emerald-50 text-emerald-900 font-semibold';
                    } else if (isSelectedOpt && !isCorrectOpt) {
                      cls = 'border-rose-400 bg-rose-50 text-rose-900';
                    }
                    return (
                      <div key={optIdx} className={`rounded-xl border px-4 py-2.5 text-sm ${cls}`}>
                        {opt}
                        {isCorrectOpt && ' ✓'}
                        {isSelectedOpt && !isCorrectOpt && ' (Your answer)'}
                      </div>
                    );
                  })}
                </div>

                {item.explanation && (
                  <p className="mt-4 rounded-xl bg-indigo-50/70 p-3 text-xs text-indigo-950">
                    <strong>Explanation:</strong> {item.explanation}
                  </p>
                )}
              </div>
            ))
          : questions.map((q, idx) => (
              <div
                key={q.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <h3 className="font-semibold text-slate-900">
                  Q{idx + 1}. {q.question_text}{' '}
                  <span className="text-xs font-normal text-slate-500">({q.marks} mark)</span>
                </h3>
                <div className="mt-4 space-y-2.5">
                  {q.options.map((opt, optIdx) => {
                    const selected = answers[q.id] === optIdx;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => handleSelect(q.id, optIdx)}
                        className={`w-full text-left rounded-xl border px-4 py-3 text-sm transition-colors ${
                          selected
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-900 font-medium'
                            : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
      </div>

      {!result && questions.length > 0 && (
        <div className="mt-8 flex justify-end">
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
          >
            {submitting ? 'Submitting & Grading...' : 'Submit Quiz'}
          </button>
        </div>
      )}
    </div>
  );
}

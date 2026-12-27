import { BookOpen, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          <Sparkles className="h-3.5 w-3.5" /> About SS Reader
        </div>
        <h1 className="mt-4 text-3xl font-bold text-slate-900">
          Empowering Class 9 Students
        </h1>
        <p className="mt-4 text-slate-600 leading-relaxed">
          SS Reader is a focused educational portal designed specifically for Class 9 students.
          Our goal is to make high-quality chapter notes, presentations (PPTs), worksheets,
          and self-assessment quizzes accessible in one clean, distraction-free place.
        </p>

        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-5">
            <BookOpen className="h-6 w-6 text-indigo-600" />
            <h2 className="mt-3 font-bold text-slate-900">Structured Chapters</h2>
            <p className="mt-1 text-xs text-slate-600">
              Every subject is organized chapter-by-chapter for quick revision before exams.
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-5">
            <CheckCircle2 className="h-6 w-6 text-emerald-600" />
            <h2 className="mt-3 font-bold text-slate-900">Interactive Quizzes</h2>
            <p className="mt-1 text-xs text-slate-600">
              Timed MCQs with instant server-verified scoring and detailed answer explanations.
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-5">
            <ShieldCheck className="h-6 w-6 text-amber-600" />
            <h2 className="mt-3 font-bold text-slate-900">Safe & Private</h2>
            <p className="mt-1 text-xs text-slate-600">
              Protected student accounts and secure resource downloads powered by Supabase.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

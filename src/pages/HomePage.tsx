import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  FileText,
  HelpCircle,
  Megaphone,
  Search,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Announcement, Quiz, Resource, Subject } from '../types/database';

export function HomePage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function loadHomeData() {
      const [subRes, annRes, quizRes, resRes] = await Promise.all([
        supabase
          .from('subjects')
          .select('*')
          .eq('is_published', true)
          .order('display_order', { ascending: true }),
        supabase
          .from('announcements')
          .select('*')
          .eq('is_published', true)
          .order('created_at', { ascending: false })
          .limit(3),
        supabase
          .from('quizzes')
          .select('*, subjects(name, slug)')
          .eq('is_published', true)
          .order('created_at', { ascending: false })
          .limit(4),
        supabase
          .from('resources')
          .select('*, subjects(name, slug)')
          .eq('is_published', true)
          .order('created_at', { ascending: false })
          .limit(4),
      ]);

      if (subRes.data) setSubjects(subRes.data as Subject[]);
      if (annRes.data) setAnnouncements(annRes.data as Announcement[]);
      if (quizRes.data) setQuizzes(quizRes.data as Quiz[]);
      if (resRes.data) setResources(resRes.data as Resource[]);
      setLoading(false);
    }

    loadHomeData();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/search');
    }
  };

  const colorMap: Record<string, string> = {
    indigo: 'bg-indigo-50 text-indigo-700 border-indigo-100',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    amber: 'bg-amber-50 text-amber-700 border-amber-100',
    rose: 'bg-rose-50 text-rose-700 border-rose-100',
    cyan: 'bg-cyan-50 text-cyan-700 border-cyan-100',
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/20 px-3.5 py-1 text-xs font-semibold text-indigo-200 ring-1 ring-indigo-400/30">
              <Sparkles className="h-3.5 w-3.5" />
              Class 9 Complete Learning Hub
            </div>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Master Class 9 with Clarity & Confidence
            </h1>
            <p className="mt-5 text-lg text-indigo-100/90 leading-relaxed">
              Access chapter-wise study notes, downloadable PDFs & PPT presentations, and
              interactive MCQ quizzes with instant scoring and detailed answer explanations.
            </p>

            <form onSubmit={handleSearch} className="mt-8 flex flex-col sm:flex-row gap-3 max-w-xl">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search chapters, notes, PDFs, or quizzes..."
                  className="w-full rounded-xl bg-white py-3.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-indigo-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg hover:bg-indigo-400 transition-colors"
              >
                Search
              </button>
            </form>

            <div className="mt-8 flex flex-wrap gap-6 text-sm text-indigo-200">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Chapter-wise PDFs & PPTs
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Timed MCQ Quizzes
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Instant Answer Review
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Announcements */}
      {announcements.length > 0 && (
        <section className="border-b border-slate-200 bg-amber-50/70">
          <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex items-start gap-3">
              <Megaphone className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                {announcements.map((a) => (
                  <div key={a.id} className="text-sm text-slate-800">
                    <span className="font-semibold text-amber-900">{a.title}:</span>{' '}
                    <span>{a.content}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Subjects Grid */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Class 9 Subjects
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Choose a subject to browse chapters, study materials, and quizzes.
            </p>
          </div>
          <Link
            to="/subjects"
            className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-40 animate-pulse rounded-2xl bg-slate-200/70" />
            ))}
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {subjects.map((subject) => (
              <Link
                key={subject.id}
                to={`/subjects/${subject.slug}`}
                className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
              >
                <div
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${
                    colorMap[subject.color] || colorMap.indigo
                  }`}
                >
                  <BookOpen className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-indigo-600">
                  {subject.name}
                </h3>
                <p className="mt-2 text-sm text-slate-600 line-clamp-2">
                  {subject.description}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600">
                  Open chapters <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Quizzes & Resources */}
      <section className="border-t border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-2">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <HelpCircle className="h-5 w-5 text-indigo-600" />
                Featured MCQ Quizzes
              </h2>
              <Link to="/quizzes" className="text-sm font-semibold text-indigo-600 hover:underline">
                All quizzes
              </Link>
            </div>
            <div className="mt-5 space-y-3">
              {quizzes.length === 0 ? (
                <p className="text-sm text-slate-500">No quizzes published yet.</p>
              ) : (
                quizzes.map((quiz) => (
                  <Link
                    key={quiz.id}
                    to={`/quizzes/${quiz.id}`}
                    className="block rounded-xl border border-slate-200 p-4 hover:border-indigo-300 hover:bg-indigo-50/30 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                        {quiz.subjects?.name || 'Class 9'}
                      </span>
                      <span className="text-xs text-slate-500">
                        {quiz.time_limit_minutes} mins • Pass {quiz.passing_score}%
                      </span>
                    </div>
                    <h3 className="mt-1 font-semibold text-slate-900">{quiz.title}</h3>
                    <p className="mt-1 text-xs text-slate-600 line-clamp-1">{quiz.description}</p>
                  </Link>
                ))
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <FileText className="h-5 w-5 text-emerald-600" />
                Latest Study Resources
              </h2>
              <Link to="/resources" className="text-sm font-semibold text-indigo-600 hover:underline">
                All resources
              </Link>
            </div>
            <div className="mt-5 space-y-3">
              {resources.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                  Resources uploaded by admins will appear here.
                </div>
              ) : (
                resources.map((res) => (
                  <Link
                    key={res.id}
                    to="/resources"
                    className="block rounded-xl border border-slate-200 p-4 hover:border-emerald-300 hover:bg-emerald-50/30 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold uppercase text-slate-700">
                        {res.resource_type}
                      </span>
                      <span className="text-xs text-slate-500">
                        {res.download_count} downloads
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-semibold text-slate-900">{res.title}</h3>
                    <p className="mt-1 text-xs text-slate-600 line-clamp-1">{res.description}</p>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

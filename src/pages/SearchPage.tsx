import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookOpen, FileText, HelpCircle, Search } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Chapter, Quiz, Resource, Subject } from '../types/database';

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQ = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQ);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setSubjects([]);
      setChapters([]);
      setResources([]);
      setQuizzes([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      const pattern = `%${q}%`;
      const [subRes, chRes, resRes, quizRes] = await Promise.all([
        supabase
          .from('subjects')
          .select('*')
          .eq('is_published', true)
          .or(`name.ilike.${pattern},description.ilike.${pattern}`)
          .limit(10),
        supabase
          .from('chapters')
          .select('*, subjects(name, slug)')
          .eq('is_published', true)
          .or(`title.ilike.${pattern},summary.ilike.${pattern}`)
          .limit(15),
        supabase
          .from('resources')
          .select('*, subjects(name, slug)')
          .eq('is_published', true)
          .or(`title.ilike.${pattern},description.ilike.${pattern}`)
          .limit(15),
        supabase
          .from('quizzes')
          .select('*, subjects(name, slug)')
          .eq('is_published', true)
          .or(`title.ilike.${pattern},description.ilike.${pattern}`)
          .limit(15),
      ]);

      setSubjects((subRes.data as Subject[]) || []);
      setChapters((chRes.data as Chapter[]) || []);
      setResources((resRes.data as Resource[]) || []);
      setQuizzes((quizRes.data as Quiz[]) || []);
      setLoading(false);
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams(query.trim() ? { q: query.trim() } : {});
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">Search SS Reader</h1>
      <p className="mt-2 text-sm text-slate-600">
        Search across all Class 9 subjects, chapters, study resources, and quizzes.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Type a keyword (e.g., Polynomials, Matter, Motion, Revolution)..."
          className="w-full rounded-2xl border border-slate-300 bg-white py-4 pl-12 pr-4 text-base shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
        />
      </form>

      {loading && (
        <div className="mt-8 text-sm text-slate-500">Searching library...</div>
      )}

      {!loading && query.trim() && (
        <div className="mt-8 space-y-8">
          {subjects.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-indigo-600" /> Subjects
              </h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {subjects.map((s) => (
                  <Link
                    key={s.id}
                    to={`/subjects/${s.slug}`}
                    className="rounded-xl border border-slate-200 bg-white p-4 hover:border-indigo-300"
                  >
                    <h3 className="font-semibold text-slate-900">{s.name}</h3>
                    <p className="mt-1 text-xs text-slate-600">{s.description}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {chapters.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-slate-900">Chapters</h2>
              <div className="mt-3 space-y-2">
                {chapters.map((c) => (
                  <Link
                    key={c.id}
                    to={`/subjects/${c.subjects?.slug || ''}`}
                    className="block rounded-xl border border-slate-200 bg-white p-4 hover:border-indigo-300"
                  >
                    <span className="text-xs font-semibold text-indigo-600">
                      {c.subjects?.name} • Chapter {c.chapter_number}
                    </span>
                    <h3 className="font-semibold text-slate-900">{c.title}</h3>
                    <p className="mt-1 text-xs text-slate-600">{c.summary}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {quizzes.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <HelpCircle className="h-5 w-5 text-indigo-600" /> Quizzes
              </h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {quizzes.map((qz) => (
                  <Link
                    key={qz.id}
                    to={`/quizzes/${qz.id}`}
                    className="rounded-xl border border-slate-200 bg-white p-4 hover:border-indigo-300"
                  >
                    <span className="text-xs font-semibold text-indigo-600">{qz.subjects?.name}</span>
                    <h3 className="font-semibold text-slate-900">{qz.title}</h3>
                    <p className="mt-1 text-xs text-slate-600">{qz.description}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {resources.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <FileText className="h-5 w-5 text-emerald-600" /> Resources
              </h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {resources.map((r) => (
                  <Link
                    key={r.id}
                    to="/resources"
                    className="rounded-xl border border-slate-200 bg-white p-4 hover:border-emerald-300"
                  >
                    <span className="text-xs font-semibold uppercase text-emerald-600">
                      {r.resource_type} • {r.subjects?.name}
                    </span>
                    <h3 className="font-semibold text-slate-900">{r.title}</h3>
                    <p className="mt-1 text-xs text-slate-600">{r.description}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {subjects.length === 0 &&
            chapters.length === 0 &&
            quizzes.length === 0 &&
            resources.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                No results found for "{query}". Try another keyword.
              </div>
            )}
        </div>
      )}
    </div>
  );
}

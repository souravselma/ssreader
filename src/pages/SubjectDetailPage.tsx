import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Download, FileText, HelpCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Chapter, Quiz, Resource, Subject } from '../types/database';

export function SubjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user, session } = useAuth();
  const [subject, setSubject] = useState<Subject | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    async function load() {
      if (!slug) return;
      const { data: sub } = await supabase
        .from('subjects')
        .select('*')
        .eq('slug', slug)
        .single();

      if (!sub) {
        setLoading(false);
        return;
      }
      setSubject(sub as Subject);

      const [chRes, resRes, qRes] = await Promise.all([
        supabase
          .from('chapters')
          .select('*')
          .eq('subject_id', sub.id)
          .eq('is_published', true)
          .order('chapter_number', { ascending: true }),
        supabase
          .from('resources')
          .select('*')
          .eq('subject_id', sub.id)
          .eq('is_published', true)
          .order('created_at', { ascending: false }),
        supabase
          .from('quizzes')
          .select('*')
          .eq('subject_id', sub.id)
          .eq('is_published', true)
          .order('created_at', { ascending: false }),
      ]);

      if (chRes.data) setChapters(chRes.data as Chapter[]);
      if (resRes.data) setResources(resRes.data as Resource[]);
      if (qRes.data) setQuizzes(qRes.data as Quiz[]);
      setLoading(false);
    }
    load();
  }, [slug]);

  const handleDownload = async (resourceId: string) => {
    setErrorMsg('');
    if (!user || !session) {
      setErrorMsg('Please sign in as a student to download study resources.');
      return;
    }

    setDownloadingId(resourceId);
    try {
      const { data, error } = await supabase.functions.invoke('get-resource-url', {
        body: { resource_id: resourceId },
      });
      if (error || !data?.url) {
        setErrorMsg(error?.message || data?.error || 'Could not generate download link.');
      } else {
        window.open(data.url, '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Download failed');
    } finally {
      setDownloadingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (!subject) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Subject not found</h1>
        <Link to="/subjects" className="mt-4 inline-block text-indigo-600 hover:underline">
          Back to Subjects
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/subjects"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" /> All Subjects
      </Link>

      <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <BookOpen className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">{subject.name}</h1>
            <p className="text-sm text-slate-600">{subject.description}</p>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 flex items-center justify-between">
          <span>{errorMsg}</span>
          {!user && (
            <Link to="/auth" className="font-semibold underline">
              Sign in now
            </Link>
          )}
        </div>
      )}

      {/* Chapters */}
      <section className="mt-10">
        <h2 className="text-xl font-bold text-slate-900">Chapters ({chapters.length})</h2>
        {chapters.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">No chapters added yet.</p>
        ) : (
          <div className="mt-4 space-y-4">
            {chapters.map((ch) => {
              const chResources = resources.filter((r) => r.chapter_id === ch.id);
              const chQuizzes = quizzes.filter((q) => q.chapter_id === ch.id);
              return (
                <div
                  key={ch.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                        Chapter {ch.chapter_number}
                      </span>
                      <h3 className="text-lg font-bold text-slate-900">{ch.title}</h3>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">{ch.summary}</p>

                  {(chResources.length > 0 || chQuizzes.length > 0) && (
                    <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap gap-3">
                      {chResources.map((res) => (
                        <button
                          key={res.id}
                          onClick={() => handleDownload(res.id)}
                          disabled={downloadingId === res.id}
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:bg-indigo-50"
                        >
                          <Download className="h-3.5 w-3.5 text-indigo-600" />
                          {downloadingId === res.id ? 'Preparing...' : `${res.title} (${res.resource_type.toUpperCase()})`}
                        </button>
                      ))}
                      {chQuizzes.map((q) => (
                        <Link
                          key={q.id}
                          to={`/quizzes/${q.id}`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                        >
                          <HelpCircle className="h-3.5 w-3.5" />
                          Take Quiz: {q.title}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Subject-level resources without chapter */}
      {resources.some((r) => !r.chapter_id) && (
        <section className="mt-10">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <FileText className="h-5 w-5 text-emerald-600" />
            General Subject Resources
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {resources
              .filter((r) => !r.chapter_id)
              .map((res) => (
                <div
                  key={res.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4"
                >
                  <div>
                    <span className="text-xs font-semibold uppercase text-emerald-600">
                      {res.resource_type}
                    </span>
                    <h3 className="font-semibold text-slate-900">{res.title}</h3>
                    <p className="text-xs text-slate-500">{res.description}</p>
                  </div>
                  <button
                    onClick={() => handleDownload(res.id)}
                    disabled={downloadingId === res.id}
                    className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    {downloadingId === res.id ? '...' : 'Download'}
                  </button>
                </div>
              ))}
          </div>
        </section>
      )}
    </div>
  );
}

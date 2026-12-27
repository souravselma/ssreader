import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, FileText, Filter, Search } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Resource, Subject } from '../types/database';

export function ResourcesPage() {
  const { user } = useAuth();
  const [resources, setResources] = useState<Resource[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    async function load() {
      const [resData, subData] = await Promise.all([
        supabase
          .from('resources')
          .select('*, subjects(name, slug), chapters(title, chapter_number)')
          .eq('is_published', true)
          .order('created_at', { ascending: false }),
        supabase
          .from('subjects')
          .select('*')
          .eq('is_published', true)
          .order('display_order', { ascending: true }),
      ]);
      if (resData.data) setResources(resData.data as Resource[]);
      if (subData.data) setSubjects(subData.data as Subject[]);
      setLoading(false);
    }
    load();
  }, []);

  const filtered = resources.filter((r) => {
    const matchSubject = selectedSubject === 'all' || r.subject_id === selectedSubject;
    const matchType = selectedType === 'all' || r.resource_type === selectedType;
    const matchQuery =
      !query.trim() ||
      r.title.toLowerCase().includes(query.toLowerCase()) ||
      r.description.toLowerCase().includes(query.toLowerCase());
    return matchSubject && matchType && matchQuery;
  });

  const handleDownload = async (resourceId: string) => {
    setErrorMsg('');
    if (!user) {
      setErrorMsg('Please sign in to your student account to download resources.');
      return;
    }
    setDownloadingId(resourceId);
    try {
      const { data, error } = await supabase.functions.invoke('get-resource-url', {
        body: { resource_id: resourceId },
      });
      if (error || !data?.url) {
        setErrorMsg(error?.message || data?.error || 'Failed to get download link.');
      } else {
        setResources((prev) =>
          prev.map((item) =>
            item.id === resourceId
              ? { ...item, download_count: item.download_count + 1 }
              : item
          )
        );
        window.open(data.url, '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Download error');
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Study Resources</h1>
        <p className="mt-2 text-sm text-slate-600">
          Download Class 9 PDFs, PPT presentations, chapter notes, and practice worksheets.
        </p>
      </div>

      {/* Filters */}
      <div className="mt-6 grid gap-3 sm:grid-cols-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="sm:col-span-2 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by title or topic..."
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm bg-white focus:border-indigo-500 focus:outline-none"
          >
            <option value="all">All Subjects</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          className="w-full rounded-xl border border-slate-200 py-2.5 px-3 text-sm bg-white focus:border-indigo-500 focus:outline-none"
        >
          <option value="all">All Types</option>
          <option value="pdf">PDF</option>
          <option value="ppt">PPT / Slides</option>
          <option value="notes">Notes</option>
          <option value="worksheet">Worksheet</option>
          <option value="image">Image / Diagram</option>
        </select>
      </div>

      {errorMsg && (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 flex items-center justify-between">
          <span>{errorMsg}</span>
          {!user && (
            <Link to="/auth" className="font-semibold underline">
              Student Login
            </Link>
          )}
        </div>
      )}

      {loading ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-40 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <FileText className="mx-auto h-10 w-10 text-slate-400" />
          <h3 className="mt-3 text-base font-semibold text-slate-900">No resources found</h3>
          <p className="mt-1 text-sm text-slate-500">
            Try adjusting your filters or check back when admins upload new study files.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((res) => (
            <div
              key={res.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold uppercase text-indigo-700">
                    {res.resource_type}
                  </span>
                  <span className="text-xs text-slate-500">
                    {res.download_count} downloads
                  </span>
                </div>
                <h2 className="mt-3 text-lg font-bold text-slate-900">{res.title}</h2>
                <p className="mt-1 text-xs font-medium text-slate-500">
                  {res.subjects?.name}
                  {res.chapters ? ` • Ch. ${res.chapters.chapter_number}: ${res.chapters.title}` : ''}
                </p>
                <p className="mt-2 text-sm text-slate-600 line-clamp-2">{res.description}</p>
              </div>
              <button
                onClick={() => handleDownload(res.id)}
                disabled={downloadingId === res.id}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                <Download className="h-4 w-4" />
                {downloadingId === res.id ? 'Preparing link...' : 'Download Resource'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

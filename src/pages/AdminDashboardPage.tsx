import { useEffect, useState, useCallback } from 'react';
import {
  BookOpen,
  FileText,
  HelpCircle,
  Mail,
  Megaphone,
  Plus,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type {
  AdminQuizQuestion,
  Announcement,
  Chapter,
  ContactMessage,
  Profile,
  Quiz,
  Resource,
  ResourceType,
  Subject,
} from '../types/database';

type TabKey = 'subjects' | 'resources' | 'quizzes' | 'announcements' | 'messages' | 'users' | 'settings';

export function AdminDashboardPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<TabKey>('subjects');
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [selectedQuizId, setSelectedQuizId] = useState<string>('');
  const [questions, setQuestions] = useState<AdminQuizQuestion[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [usersList, setUsersList] = useState<Profile[]>([]);
  const [siteTitle, setSiteTitle] = useState('SS Reader');
  const [siteTagline, setSiteTagline] = useState('Your Complete Class 9 Study Companion');
  const [statusMsg, setStatusMsg] = useState('');

  // Subject form
  const [subName, setSubName] = useState('');
  const [subDesc, setSubDesc] = useState('');

  // Chapter form
  const [chSubjectId, setChSubjectId] = useState('');
  const [chNum, setChNum] = useState(1);
  const [chTitle, setChTitle] = useState('');
  const [chSummary, setChSummary] = useState('');

  // Resource form
  const [resSubjectId, setResSubjectId] = useState('');
  const [resChapterId, setResChapterId] = useState('');
  const [resTitle, setResTitle] = useState('');
  const [resDesc, setResDesc] = useState('');
  const [resType, setResType] = useState<ResourceType>('pdf');
  const [resFile, setResFile] = useState<File | null>(null);
  const [resExternalUrl, setResExternalUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  // Quiz form
  const [quizSubjectId, setQuizSubjectId] = useState('');
  const [quizTitle, setQuizTitle] = useState('');
  const [quizDesc, setQuizDesc] = useState('');
  const [quizMinutes, setQuizMinutes] = useState(15);
  const [quizPass, setQuizPass] = useState(60);

  // Question form
  const [qText, setQText] = useState('');
  const [qOpt0, setQOpt0] = useState('');
  const [qOpt1, setQOpt1] = useState('');
  const [qOpt2, setQOpt2] = useState('');
  const [qOpt3, setQOpt3] = useState('');
  const [qCorrect, setQCorrect] = useState(0);
  const [qExp, setQExp] = useState('');

  // Announcement form
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annPriority, setAnnPriority] = useState<'normal' | 'important' | 'urgent'>('normal');

  const loadAll = useCallback(async () => {
    const [subRes, chRes, resRes, qRes, annRes, msgRes, setRes] = await Promise.all([
      supabase.from('subjects').select('*').order('display_order', { ascending: true }),
      supabase.from('chapters').select('*, subjects(name)').order('chapter_number', { ascending: true }),
      supabase.from('resources').select('*, subjects(name), chapters(title)').order('created_at', { ascending: false }),
      supabase.from('quizzes').select('*, subjects(name)').order('created_at', { ascending: false }),
      supabase.from('announcements').select('*').order('created_at', { ascending: false }),
      supabase.from('contact_messages').select('*').order('created_at', { ascending: false }),
      supabase.from('site_settings').select('*').eq('key', 'site_info').single(),
    ]);

    if (subRes.data) {
      setSubjects(subRes.data as Subject[]);
      if (subRes.data.length > 0) {
        setChSubjectId((prev) => prev || subRes.data[0].id);
        setResSubjectId((prev) => prev || subRes.data[0].id);
        setQuizSubjectId((prev) => prev || subRes.data[0].id);
      }
    }
    if (chRes.data) setChapters(chRes.data as Chapter[]);
    if (resRes.data) setResources(resRes.data as Resource[]);
    if (qRes.data) {
      setQuizzes(qRes.data as Quiz[]);
      if (qRes.data.length > 0) {
        setSelectedQuizId((prev) => prev || qRes.data[0].id);
      }
    }
    if (annRes.data) setAnnouncements(annRes.data as Announcement[]);
    if (msgRes.data) setMessages(msgRes.data as ContactMessage[]);
    if (setRes.data?.value) {
      const val = setRes.data.value as { name?: string; tagline?: string };
      if (val.name) setSiteTitle(val.name);
      if (val.tagline) setSiteTagline(val.tagline);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (!selectedQuizId) {
      setQuestions([]);
      return;
    }
    supabase
      .from('quiz_questions')
      .select('*')
      .eq('quiz_id', selectedQuizId)
      .order('display_order', { ascending: true })
      .then(({ data }) => {
        if (data) setQuestions(data as AdminQuizQuestion[]);
      });
  }, [selectedQuizId]);

  const loadUsers = async () => {
    const { data, error } = await supabase.functions.invoke('admin-manage-users', {
      method: 'GET',
    });
    if (!error && data?.users) {
      setUsersList(data.users as Profile[]);
    }
  };

  useEffect(() => {
    if (tab === 'users') {
      loadUsers();
    }
  }, [tab]);

  const slugify = (s: string) =>
    s
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from('subjects').insert({
      name: subName.trim(),
      slug: slugify(subName),
      description: subDesc.trim(),
      display_order: subjects.length + 1,
    });
    if (error) setStatusMsg(error.message);
    else {
      setSubName('');
      setSubDesc('');
      setStatusMsg('Subject created.');
      loadAll();
    }
  };

  const handleDeleteSubject = async (id: string) => {
    await supabase.from('subjects').delete().eq('id', id);
    loadAll();
  };

  const handleCreateChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from('chapters').insert({
      subject_id: chSubjectId,
      chapter_number: chNum,
      title: chTitle.trim(),
      slug: slugify(chTitle),
      summary: chSummary.trim(),
    });
    if (error) setStatusMsg(error.message);
    else {
      setChTitle('');
      setChSummary('');
      setChNum((n) => n + 1);
      setStatusMsg('Chapter created.');
      loadAll();
    }
  };

  const handleDeleteChapter = async (id: string) => {
    await supabase.from('chapters').delete().eq('id', id);
    loadAll();
  };

  const handleCreateResource = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);
    setStatusMsg('');
    try {
      let storagePath: string | null = null;
      let fileSize = 0;
      let mimeType = '';

      if (resFile) {
        const cleanName = `${Date.now()}-${resFile.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
        const path = `${resSubjectId}/${cleanName}`;
        const { error: uploadErr } = await supabase.storage
          .from('educational-resources')
          .upload(path, resFile, { upsert: true });

        if (uploadErr) throw uploadErr;
        storagePath = path;
        fileSize = resFile.size;
        mimeType = resFile.type;
      }

      const { error } = await supabase.from('resources').insert({
        subject_id: resSubjectId,
        chapter_id: resChapterId || null,
        title: resTitle.trim(),
        description: resDesc.trim(),
        resource_type: resType,
        storage_path: storagePath,
        external_url: resExternalUrl.trim() || null,
        file_size_bytes: fileSize,
        mime_type: mimeType,
        uploaded_by: user?.id ?? null,
      });

      if (error) throw error;
      setResTitle('');
      setResDesc('');
      setResFile(null);
      setResExternalUrl('');
      setStatusMsg('Resource uploaded successfully.');
      loadAll();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteResource = async (res: Resource) => {
    if (res.storage_path) {
      await supabase.storage.from('educational-resources').remove([res.storage_path]);
    }
    await supabase.from('resources').delete().eq('id', res.id);
    loadAll();
  };

  const handleCreateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from('quizzes').insert({
      subject_id: quizSubjectId,
      title: quizTitle.trim(),
      description: quizDesc.trim(),
      time_limit_minutes: quizMinutes,
      passing_score: quizPass,
      created_by: user?.id ?? null,
    });
    if (error) setStatusMsg(error.message);
    else {
      setQuizTitle('');
      setQuizDesc('');
      setStatusMsg('Quiz created.');
      loadAll();
    }
  };

  const handleDeleteQuiz = async (id: string) => {
    await supabase.from('quizzes').delete().eq('id', id);
    if (selectedQuizId === id) setSelectedQuizId('');
    loadAll();
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedQuizId) return;
    const { error } = await supabase.from('quiz_questions').insert({
      quiz_id: selectedQuizId,
      question_text: qText.trim(),
      options: [qOpt0.trim(), qOpt1.trim(), qOpt2.trim(), qOpt3.trim()],
      correct_option_index: qCorrect,
      explanation: qExp.trim(),
      display_order: questions.length + 1,
    });
    if (error) setStatusMsg(error.message);
    else {
      setQText('');
      setQOpt0('');
      setQOpt1('');
      setQOpt2('');
      setQOpt3('');
      setQExp('');
      const { data } = await supabase
        .from('quiz_questions')
        .select('*')
        .eq('quiz_id', selectedQuizId)
        .order('display_order', { ascending: true });
      if (data) setQuestions(data as AdminQuizQuestion[]);
      setStatusMsg('Question added.');
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    await supabase.from('quiz_questions').delete().eq('id', id);
    setQuestions((prev) => prev.filter((q) => q.id !== id));
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from('announcements').insert({
      title: annTitle.trim(),
      content: annContent.trim(),
      priority: annPriority,
      created_by: user?.id ?? null,
    });
    if (error) setStatusMsg(error.message);
    else {
      setAnnTitle('');
      setAnnContent('');
      setStatusMsg('Announcement published.');
      loadAll();
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    await supabase.from('announcements').delete().eq('id', id);
    loadAll();
  };

  const handleUpdateMessageStatus = async (
    id: string,
    status: ContactMessage['status']
  ) => {
    await supabase.from('contact_messages').update({ status }).eq('id', id);
    loadAll();
  };

  const handleRoleChange = async (userId: string, role: 'student' | 'admin') => {
    const { data, error } = await supabase.functions.invoke('admin-manage-users', {
      body: { action: 'update_role', user_id: userId, role },
    });
    if (error || data?.error) {
      setStatusMsg(error?.message || data?.error || 'Failed to update role');
    } else {
      setStatusMsg('User role updated.');
      loadUsers();
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase
      .from('site_settings')
      .upsert({
        key: 'site_info',
        value: { name: siteTitle, tagline: siteTagline, grade: 'Class 9' },
      });
    if (error) setStatusMsg(error.message);
    else setStatusMsg('Site settings saved.');
  };

  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: 'subjects', label: 'Subjects & Chapters', icon: <BookOpen className="h-4 w-4" /> },
    { key: 'resources', label: 'Resources', icon: <FileText className="h-4 w-4" /> },
    { key: 'quizzes', label: 'Quizzes', icon: <HelpCircle className="h-4 w-4" /> },
    { key: 'announcements', label: 'Announcements', icon: <Megaphone className="h-4 w-4" /> },
    { key: 'messages', label: `Messages (${messages.filter((m) => m.status === 'new').length})`, icon: <Mail className="h-4 w-4" /> },
    { key: 'users', label: 'Users', icon: <Users className="h-4 w-4" /> },
    { key: 'settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
            <p className="text-xs text-slate-500">
              Manage Class 9 subjects, chapters, private PDF/PPT resources, quizzes, and students.
            </p>
          </div>
        </div>
        <div className="flex gap-3 text-xs font-semibold">
          <span className="rounded-lg bg-white border border-slate-200 px-3 py-2">
            {subjects.length} Subjects
          </span>
          <span className="rounded-lg bg-white border border-slate-200 px-3 py-2">
            {resources.length} Resources
          </span>
          <span className="rounded-lg bg-white border border-slate-200 px-3 py-2">
            {quizzes.length} Quizzes
          </span>
        </div>
      </div>

      {statusMsg && (
        <div className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm text-indigo-800 flex justify-between">
          <span>{statusMsg}</span>
          <button onClick={() => setStatusMsg('')} className="font-semibold">
            Dismiss
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
              tab === t.key
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB: SUBJECTS & CHAPTERS */}
      {tab === 'subjects' && (
        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Add Subject</h2>
            <form onSubmit={handleCreateSubject} className="space-y-3">
              <input
                type="text"
                required
                value={subName}
                onChange={(e) => setSubName(e.target.value)}
                placeholder="Subject name (e.g. Hindi)"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
              <textarea
                rows={2}
                value={subDesc}
                onChange={(e) => setSubDesc(e.target.value)}
                placeholder="Short description..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
              <button className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">
                <Plus className="h-4 w-4" /> Add Subject
              </button>
            </form>

            <div className="pt-4 border-t border-slate-100 space-y-2">
              {subjects.map((s) => (
                <div key={s.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm">
                  <span className="font-semibold text-slate-800">{s.name}</span>
                  <button onClick={() => handleDeleteSubject(s.id)} className="text-rose-600 hover:text-rose-800">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Add Chapter</h2>
            <form onSubmit={handleCreateChapter} className="space-y-3">
              <select
                value={chSubjectId}
                onChange={(e) => setChSubjectId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  min={1}
                  required
                  value={chNum}
                  onChange={(e) => setChNum(Number(e.target.value))}
                  placeholder="Ch #"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  value={chTitle}
                  onChange={(e) => setChTitle(e.target.value)}
                  placeholder="Chapter title"
                  className="col-span-2 rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <textarea
                rows={2}
                value={chSummary}
                onChange={(e) => setChSummary(e.target.value)}
                placeholder="Chapter summary..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
              <button className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">
                <Plus className="h-4 w-4" /> Add Chapter
              </button>
            </form>

            <div className="pt-4 border-t border-slate-100 max-h-64 overflow-y-auto space-y-2">
              {chapters.map((c) => (
                <div key={c.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2 text-xs">
                  <span>
                    <strong>{c.subjects?.name}</strong> • Ch.{c.chapter_number}: {c.title}
                  </span>
                  <button onClick={() => handleDeleteChapter(c.id)} className="text-rose-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: RESOURCES */}
      {tab === 'resources' && (
        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <form onSubmit={handleCreateResource} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <h2 className="text-lg font-bold text-slate-900">Upload Study Resource</h2>
            <select
              value={resSubjectId}
              onChange={(e) => setResSubjectId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <select
              value={resChapterId}
              onChange={(e) => setResChapterId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white"
            >
              <option value="">General (No specific chapter)</option>
              {chapters
                .filter((c) => c.subject_id === resSubjectId)
                .map((c) => (
                  <option key={c.id} value={c.id}>Ch.{c.chapter_number}: {c.title}</option>
                ))}
            </select>
            <input
              type="text"
              required
              value={resTitle}
              onChange={(e) => setResTitle(e.target.value)}
              placeholder="Resource title"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
            <select
              value={resType}
              onChange={(e) => setResType(e.target.value as ResourceType)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white"
            >
              <option value="pdf">PDF</option>
              <option value="ppt">PPT / Presentation</option>
              <option value="notes">Notes</option>
              <option value="worksheet">Worksheet</option>
              <option value="image">Image</option>
            </select>
            <textarea
              rows={2}
              value={resDesc}
              onChange={(e) => setResDesc(e.target.value)}
              placeholder="Description..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Upload File (PDF, PPT, DOC, Image — Private Storage)
              </label>
              <input
                type="file"
                onChange={(e) => setResFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-slate-600"
              />
            </div>
            <input
              type="url"
              value={resExternalUrl}
              onChange={(e) => setResExternalUrl(e.target.value)}
              placeholder="Or external URL (optional)"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
            <button
              disabled={uploading}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white"
            >
              <Upload className="h-4 w-4" />
              {uploading ? 'Uploading...' : 'Save Resource'}
            </button>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <h2 className="text-lg font-bold text-slate-900">Uploaded Resources ({resources.length})</h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {resources.map((r) => (
                <div key={r.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-sm">
                  <div>
                    <span className="text-xs font-bold uppercase text-indigo-600">{r.resource_type}</span>
                    <div className="font-semibold text-slate-900">{r.title}</div>
                    <div className="text-xs text-slate-500">{r.download_count} downloads</div>
                  </div>
                  <button onClick={() => handleDeleteResource(r)} className="text-rose-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: QUIZZES */}
      {tab === 'quizzes' && (
        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <div className="space-y-6">
            <form onSubmit={handleCreateQuiz} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
              <h2 className="text-lg font-bold text-slate-900">Create Quiz</h2>
              <select
                value={quizSubjectId}
                onChange={(e) => setQuizSubjectId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              <input
                type="text"
                required
                value={quizTitle}
                onChange={(e) => setQuizTitle(e.target.value)}
                placeholder="Quiz title"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
              <textarea
                rows={2}
                value={quizDesc}
                onChange={(e) => setQuizDesc(e.target.value)}
                placeholder="Description..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-600">Time (mins)</label>
                  <input
                    type="number"
                    min={1}
                    value={quizMinutes}
                    onChange={(e) => setQuizMinutes(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-600">Passing (%)</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={quizPass}
                    onChange={(e) => setQuizPass(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <button className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">
                <Plus className="h-4 w-4" /> Create Quiz
              </button>
            </form>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2">
              <h3 className="font-bold text-slate-900">All Quizzes</h3>
              {quizzes.map((q) => (
                <div
                  key={q.id}
                  onClick={() => setSelectedQuizId(q.id)}
                  className={`flex items-center justify-between rounded-xl p-3 text-sm cursor-pointer border ${
                    selectedQuizId === q.id ? 'border-indigo-500 bg-indigo-50' : 'border-slate-100 bg-slate-50'
                  }`}
                >
                  <div>
                    <div className="font-semibold">{q.title}</div>
                    <div className="text-xs text-slate-500">{q.subjects?.name}</div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteQuiz(q.id);
                    }}
                    className="text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">
              Questions for Selected Quiz ({questions.length})
            </h2>
            {selectedQuizId && (
              <form onSubmit={handleAddQuestion} className="space-y-2.5 border-b border-slate-100 pb-4">
                <input
                  type="text"
                  required
                  value={qText}
                  onChange={(e) => setQText(e.target.value)}
                  placeholder="Question text..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input required value={qOpt0} onChange={(e) => setQOpt0(e.target.value)} placeholder="Option A" className="rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                  <input required value={qOpt1} onChange={(e) => setQOpt1(e.target.value)} placeholder="Option B" className="rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                  <input required value={qOpt2} onChange={(e) => setQOpt2(e.target.value)} placeholder="Option C" className="rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                  <input required value={qOpt3} onChange={(e) => setQOpt3(e.target.value)} placeholder="Option D" className="rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                </div>
                <select
                  value={qCorrect}
                  onChange={(e) => setQCorrect(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
                >
                  <option value={0}>Correct: Option A</option>
                  <option value={1}>Correct: Option B</option>
                  <option value={2}>Correct: Option C</option>
                  <option value={3}>Correct: Option D</option>
                </select>
                <input
                  type="text"
                  value={qExp}
                  onChange={(e) => setQExp(e.target.value)}
                  placeholder="Answer explanation..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                />
                <button className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white">
                  <Plus className="h-3.5 w-3.5" /> Add Question
                </button>
              </form>
            )}

            <div className="space-y-2 max-h-72 overflow-y-auto">
              {questions.map((q, idx) => (
                <div key={q.id} className="flex items-start justify-between rounded-xl bg-slate-50 p-3 text-xs">
                  <div>
                    <div className="font-semibold text-slate-900">Q{idx + 1}. {q.question_text}</div>
                    <div className="text-emerald-700 mt-0.5">
                      Answer: {q.options[q.correct_option_index]}
                    </div>
                  </div>
                  <button onClick={() => handleDeleteQuestion(q.id)} className="text-rose-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: ANNOUNCEMENTS */}
      {tab === 'announcements' && (
        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <form onSubmit={handleCreateAnnouncement} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <h2 className="text-lg font-bold text-slate-900">Post Announcement</h2>
            <input
              type="text"
              required
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="Title"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
            <textarea
              required
              rows={3}
              value={annContent}
              onChange={(e) => setAnnContent(e.target.value)}
              placeholder="Announcement details..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
            <select
              value={annPriority}
              onChange={(e) => setAnnPriority(e.target.value as 'normal' | 'important' | 'urgent')}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white"
            >
              <option value="normal">Normal</option>
              <option value="important">Important</option>
              <option value="urgent">Urgent</option>
            </select>
            <button className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white">
              Publish Announcement
            </button>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <h2 className="text-lg font-bold text-slate-900">Announcements</h2>
            {announcements.map((a) => (
              <div key={a.id} className="flex items-start justify-between rounded-xl bg-slate-50 p-3 text-sm">
                <div>
                  <span className="text-xs font-bold uppercase text-amber-700">{a.priority}</span>
                  <div className="font-semibold">{a.title}</div>
                  <p className="text-xs text-slate-600">{a.content}</p>
                </div>
                <button onClick={() => handleDeleteAnnouncement(a.id)} className="text-rose-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: MESSAGES */}
      {tab === 'messages' && (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Contact Messages</h2>
          {messages.length === 0 ? (
            <p className="text-sm text-slate-500">No messages yet.</p>
          ) : (
            <div className="space-y-3">
              {messages.map((m) => (
                <div key={m.id} className="rounded-xl border border-slate-200 p-4 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-slate-900">{m.subject}</span>
                      <span className="ml-2 text-xs text-slate-500">
                        from {m.name} ({m.email})
                      </span>
                    </div>
                    <select
                      value={m.status}
                      onChange={(e) =>
                        handleUpdateMessageStatus(m.id, e.target.value as ContactMessage['status'])
                      }
                      className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs bg-white"
                    >
                      <option value="new">New</option>
                      <option value="read">Read</option>
                      <option value="replied">Replied</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                  <p className="mt-2 text-slate-700">{m.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: USERS */}
      {tab === 'users' && (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Registered Users</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {usersList.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3 font-medium">{u.full_name || '—'}</td>
                    <td className="px-4 py-3">{u.email}</td>
                    <td className="px-4 py-3 capitalize font-semibold">{u.role}</td>
                    <td className="px-4 py-3">
                      {u.id !== user?.id && (
                        <button
                          onClick={() =>
                            handleRoleChange(u.id, u.role === 'admin' ? 'student' : 'admin')
                          }
                          className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold hover:bg-slate-50"
                        >
                          {u.role === 'admin' ? 'Make Student' : 'Promote to Admin'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: SETTINGS */}
      {tab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="mt-8 max-w-xl rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Website Settings</h2>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Site Name</label>
            <input
              type="text"
              value={siteTitle}
              onChange={(e) => setSiteTitle(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Tagline</label>
            <input
              type="text"
              value={siteTagline}
              onChange={(e) => setSiteTagline(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <button className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white">
            Save Settings
          </button>
        </form>
      )}
    </div>
  );
}

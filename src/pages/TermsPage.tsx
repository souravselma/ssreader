export function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm space-y-4">
        <h1 className="text-3xl font-bold text-slate-900">Terms of Use</h1>
        <p className="text-xs text-slate-500">Last updated: December 2026</p>
        <p className="text-sm text-slate-700 leading-relaxed">
          By accessing SS Reader, you agree to use all study notes, PDFs, PPTs, and quizzes
          strictly for personal educational purposes.
        </p>
        <h2 className="text-lg font-bold text-slate-900 pt-2">1. Acceptable Use</h2>
        <p className="text-sm text-slate-700 leading-relaxed">
          Students must not attempt to bypass authentication, share private download links
          publicly, or interfere with quiz scoring systems.
        </p>
        <h2 className="text-lg font-bold text-slate-900 pt-2">2. Educational Content</h2>
        <p className="text-sm text-slate-700 leading-relaxed">
          Content is curated for Class 9 learning support. While we strive for accuracy,
          students should always cross-check with their official school textbooks.
        </p>
      </div>
    </div>
  );
}

export function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm space-y-4">
        <h1 className="text-3xl font-bold text-slate-900">Privacy Policy</h1>
        <p className="text-xs text-slate-500">Last updated: December 2026</p>
        <p className="text-sm text-slate-700 leading-relaxed">
          SS Reader respects the privacy of Class 9 students and educators. We collect only
          the minimum information needed to provide student accounts, track quiz progress,
          and deliver educational resources securely.
        </p>
        <h2 className="text-lg font-bold text-slate-900 pt-2">1. Information We Collect</h2>
        <p className="text-sm text-slate-700 leading-relaxed">
          When you register, we store your email address, full name, optional school name,
          quiz attempts, and resource download logs. Contact form submissions are stored
          solely to respond to your inquiries.
        </p>
        <h2 className="text-lg font-bold text-slate-900 pt-2">2. Data Security</h2>
        <p className="text-sm text-slate-700 leading-relaxed">
          All data is protected by Row Level Security (RLS) policies in PostgreSQL and
          encrypted in transit. Study files are stored in private storage buckets and
          accessed via short-lived signed URLs.
        </p>
      </div>
    </div>
  );
}

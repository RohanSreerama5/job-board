import Link from 'next/link';

export default function JobNotFound() {
  return (
    <div className="mx-auto max-w-lg rounded-lg border border-slate-200 bg-white p-10 text-center shadow-sm">
      <h1 className="text-xl font-semibold text-slate-900">Job not found</h1>
      <p className="mt-2 text-sm text-slate-600">
        This listing may have been removed or never existed.
      </p>
      <Link
        href="/"
        className="mt-6 inline-block rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
      >
        Back to listings
      </Link>
    </div>
  );
}

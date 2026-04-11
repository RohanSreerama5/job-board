import Link from 'next/link';
import { notFound } from 'next/navigation';

import { getJob } from '@/lib/jobs';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

function formatSalary(min: number | null, max: number | null): string | null {
  if (min === null && max === null) return null;
  const fmt = (n: number) => `$${n.toLocaleString()}`;
  if (min !== null && max !== null) return `${fmt(min)} – ${fmt(max)}`;
  if (min !== null) return `${fmt(min)}+`;
  return `up to ${fmt(max as number)}`;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export default async function JobDetailPage({
  params,
}: {
  params: { id: string };
}) {
  let job;
  try {
    job = await getJob(params.id);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown error';
    logger.error({ err: message, job_id: params.id }, 'failed to load job detail');
    throw err;
  }
  if (!job) {
    notFound();
  }

  const salary = formatSalary(job.salaryMin, job.salaryMax);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/" className="text-sm text-slate-600 hover:text-slate-900">
        ← Back to listings
      </Link>
      <article className="space-y-6 rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
        <header className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
            {job.title}
          </h1>
          <p className="text-base text-slate-600">
            {job.company} · {job.location}
          </p>
          <div className="flex flex-wrap gap-2 pt-1 text-xs text-slate-500">
            {salary && (
              <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
                {salary}
              </span>
            )}
            <span className="rounded-full bg-slate-100 px-2.5 py-1">
              Posted {formatDate(job.createdAt)}
            </span>
          </div>
        </header>
        <div className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
          {job.description}
        </div>
      </article>
    </div>
  );
}

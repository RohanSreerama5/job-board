import Link from 'next/link';

import { listJobs, type Job } from '@/lib/jobs';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

function formatSalary(min: number | null, max: number | null): string | null {
  if (min === null && max === null) return null;
  const fmt = (n: number) =>
    n >= 1000 ? `$${Math.round(n / 1000)}k` : `$${n}`;
  if (min !== null && max !== null) return `${fmt(min)} – ${fmt(max)}`;
  if (min !== null) return `${fmt(min)}+`;
  return `up to ${fmt(max as number)}`;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export default async function HomePage() {
  let jobs: Job[] = [];
  let loadError: string | null = null;
  try {
    jobs = await listJobs(100);
  } catch (err) {
    loadError = err instanceof Error ? err.message : 'failed to load jobs';
    logger.error({ err: loadError }, 'home page: failed to load jobs');
  }

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
          Open roles
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Browse all open positions. Have one to share?{' '}
          <Link href="/jobs/new" className="font-medium text-slate-900 underline">
            Post a job
          </Link>
          .
        </p>
      </section>

      {loadError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          Could not load jobs: {loadError}
        </div>
      )}

      {!loadError && jobs.length === 0 && (
        <div className="rounded-lg border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm text-slate-600">No jobs posted yet.</p>
          <Link
            href="/jobs/new"
            className="mt-4 inline-block rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
          >
            Post the first one
          </Link>
        </div>
      )}

      {jobs.length > 0 && (
        <ul className="space-y-3">
          {jobs.map((job) => {
            const salary = formatSalary(job.salaryMin, job.salaryMax);
            return (
              <li key={job.id}>
                <Link
                  href={`/jobs/${job.id}`}
                  className="block rounded-lg border border-slate-200 bg-white p-5 transition hover:border-slate-300 hover:shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="truncate text-base font-semibold text-slate-900">
                        {job.title}
                      </h2>
                      <p className="mt-1 text-sm text-slate-600">
                        {job.company} · {job.location}
                      </p>
                    </div>
                    <div className="text-right text-xs text-slate-500">
                      {salary && (
                        <div className="font-medium text-slate-700">{salary}</div>
                      )}
                      <div>{formatDate(job.createdAt)}</div>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

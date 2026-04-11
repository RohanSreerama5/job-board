import { redirect } from 'next/navigation';

import { createJob } from '@/lib/jobs';
import { logger } from '@/lib/logger';
import { parseCreateJobInput, ValidationError } from '@/lib/validation';

async function submitJob(formData: FormData): Promise<void> {
  'use server';
  const raw = {
    title: formData.get('title'),
    company: formData.get('company'),
    location: formData.get('location'),
    description: formData.get('description'),
    salary_min: formData.get('salary_min'),
    salary_max: formData.get('salary_max'),
  };
  try {
    const input = parseCreateJobInput(raw);
    const job = await createJob(input);
    logger.info({ job_id: job.id }, 'job posted via form');
    redirect(`/jobs/${job.id}`);
  } catch (err) {
    if (err instanceof ValidationError) {
      const params = new URLSearchParams({ error: err.message });
      redirect(`/jobs/new?${params.toString()}`);
    }
    throw err;
  }
}

export default function NewJobPage({
  searchParams,
}: {
  searchParams?: { error?: string };
}) {
  const error = searchParams?.error;
  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
          Post a job
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Share an open role with the community.
        </p>
      </header>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      <form action={submitJob} className="space-y-5 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <Field name="title" label="Title" placeholder="Senior Software Engineer" required />
        <Field name="company" label="Company" placeholder="Acme Corp" required />
        <Field name="location" label="Location" placeholder="Remote — US" required />
        <div className="grid grid-cols-2 gap-4">
          <Field name="salary_min" label="Salary min (USD)" type="number" placeholder="120000" />
          <Field name="salary_max" label="Salary max (USD)" type="number" placeholder="180000" />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="description" className="block text-sm font-medium text-slate-700">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            required
            rows={8}
            placeholder="What the role involves, what you're looking for, perks, etc."
            className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm placeholder:text-slate-400 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
          />
        </div>
        <div className="flex items-center justify-end gap-3">
          <a href="/" className="text-sm text-slate-600 hover:text-slate-900">
            Cancel
          </a>
          <button
            type="submit"
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700"
          >
            Post job
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({
  name,
  label,
  placeholder,
  type = 'text',
  required = false,
}: {
  name: string;
  label: string;
  placeholder?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={name} className="block text-sm font-medium text-slate-700">
        {label}
        {!required && <span className="ml-1 text-slate-400">(optional)</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm placeholder:text-slate-400 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
      />
    </div>
  );
}

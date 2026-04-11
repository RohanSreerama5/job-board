import { randomUUID } from 'node:crypto';

import { getPool, withQueryMetrics } from './db';

export type Job = {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  salaryMin: number | null;
  salaryMax: number | null;
  createdAt: string;
};

export type CreateJobInput = {
  title: string;
  company: string;
  location: string;
  description: string;
  salaryMin: number | null;
  salaryMax: number | null;
};

type JobRow = {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  salary_min: number | null;
  salary_max: number | null;
  created_at: Date;
};

function rowToJob(row: JobRow): Job {
  return {
    id: row.id,
    title: row.title,
    company: row.company,
    location: row.location,
    description: row.description,
    salaryMin: row.salary_min,
    salaryMax: row.salary_max,
    createdAt: row.created_at.toISOString(),
  };
}

export async function listJobs(limit = 100): Promise<Job[]> {
  const safeLimit = Math.min(Math.max(Math.floor(limit), 1), 500);
  return withQueryMetrics('list_jobs', async () => {
    const result = await getPool().query<JobRow>(
      `SELECT id, title, company, location, description, salary_min, salary_max, created_at
       FROM jobs
       ORDER BY created_at DESC
       LIMIT $1`,
      [safeLimit],
    );
    return result.rows.map(rowToJob);
  });
}

export async function getJob(id: string): Promise<Job | null> {
  return withQueryMetrics('get_job', async () => {
    const result = await getPool().query<JobRow>(
      `SELECT id, title, company, location, description, salary_min, salary_max, created_at
       FROM jobs
       WHERE id = $1`,
      [id],
    );
    if (result.rowCount === 0) return null;
    return rowToJob(result.rows[0]);
  });
}

export async function createJob(input: CreateJobInput): Promise<Job> {
  return withQueryMetrics('create_job', async () => {
    const id = randomUUID();
    const result = await getPool().query<JobRow>(
      `INSERT INTO jobs (id, title, company, location, description, salary_min, salary_max)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, title, company, location, description, salary_min, salary_max, created_at`,
      [
        id,
        input.title,
        input.company,
        input.location,
        input.description,
        input.salaryMin,
        input.salaryMax,
      ],
    );
    return rowToJob(result.rows[0]);
  });
}

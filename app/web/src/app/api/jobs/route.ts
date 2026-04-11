import { NextResponse, type NextRequest } from 'next/server';

import { createJob, listJobs } from '@/lib/jobs';
import { instrument } from '@/lib/instrument';
import { parseCreateJobInput, ValidationError } from '@/lib/validation';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export const GET = instrument({ route: '/api/jobs' }, async (req: NextRequest) => {
  const url = new URL(req.url);
  const limitParam = url.searchParams.get('limit');
  const limit = limitParam ? Number(limitParam) : 100;
  if (!Number.isFinite(limit) || limit <= 0) {
    throw new ValidationError('limit must be a positive integer');
  }
  const jobs = await listJobs(limit);
  return NextResponse.json({ jobs });
});

export const POST = instrument({ route: '/api/jobs' }, async (req: NextRequest) => {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new ValidationError('request body must be valid JSON');
  }
  const input = parseCreateJobInput(body);
  const job = await createJob(input);
  return NextResponse.json({ job }, { status: 201 });
});

import { NextResponse, type NextRequest } from 'next/server';

import { getJob } from '@/lib/jobs';
import { instrument } from '@/lib/instrument';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export const GET = instrument(
  { route: '/api/jobs/[id]' },
  async (_req: NextRequest, ctx) => {
    const id = ctx.params?.id;
    if (!id) {
      return NextResponse.json({ error: 'missing id' }, { status: 400 });
    }
    const job = await getJob(id);
    if (!job) {
      return NextResponse.json({ error: 'job not found' }, { status: 404 });
    }
    return NextResponse.json({ job });
  },
);

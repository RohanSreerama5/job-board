import { NextResponse } from 'next/server';

import { pingDatabase } from '@/lib/db';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  try {
    await pingDatabase();
    return NextResponse.json({ status: 'ready' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown error';
    logger.warn({ err: message }, 'readiness check failed');
    return NextResponse.json({ status: 'not_ready', error: message }, { status: 503 });
  }
}

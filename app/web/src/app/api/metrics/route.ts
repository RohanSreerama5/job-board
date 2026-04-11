import { metrics } from '@/lib/metrics';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  const body = await metrics.registry.metrics();
  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': metrics.registry.contentType,
      'Cache-Control': 'no-store',
    },
  });
}

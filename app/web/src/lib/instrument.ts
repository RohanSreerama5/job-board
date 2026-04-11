import { NextResponse, type NextRequest } from 'next/server';
import { nanoid } from 'nanoid';

import { logger } from './logger';
import { metrics } from './metrics';
import { ValidationError } from './validation';

type Handler = (
  req: NextRequest,
  ctx: { params?: Record<string, string> },
) => Promise<Response> | Response;

export type InstrumentOptions = {
  route: string;
};

export function instrument(options: InstrumentOptions, handler: Handler): Handler {
  return async (req, ctx) => {
    const start = process.hrtime.bigint();
    const method = req.method;
    const requestId = req.headers.get('x-request-id') ?? nanoid(12);
    const reqLogger = logger.child({ request_id: requestId, method, route: options.route });

    metrics.httpInFlight.inc();
    let status = 500;
    try {
      const response = await handler(req, ctx);
      status = response.status;
      response.headers.set('x-request-id', requestId);
      reqLogger.info({ status }, 'request completed');
      return response;
    } catch (err) {
      if (err instanceof ValidationError) {
        status = 400;
        reqLogger.warn({ err: err.message }, 'validation error');
        return jsonError(400, err.message, requestId);
      }
      const message = err instanceof Error ? err.message : 'unknown error';
      reqLogger.error({ err: message }, 'unhandled error');
      status = 500;
      return jsonError(500, 'internal server error', requestId);
    } finally {
      metrics.httpInFlight.dec();
      metrics.httpRequests.inc({ method, route: options.route, status: String(status) });
      const seconds = Number(process.hrtime.bigint() - start) / 1e9;
      metrics.httpDuration.observe({ method, route: options.route }, seconds);
    }
  };
}

function jsonError(status: number, message: string, requestId: string): Response {
  return NextResponse.json(
    { error: message, request_id: requestId },
    { status, headers: { 'x-request-id': requestId } },
  );
}

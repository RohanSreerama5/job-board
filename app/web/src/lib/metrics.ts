import { Registry, Counter, Histogram, Gauge, collectDefaultMetrics } from 'prom-client';

type MetricsBundle = {
  registry: Registry;
  httpRequests: Counter<string>;
  httpDuration: Histogram<string>;
  httpInFlight: Gauge<string>;
  dbQueries: Counter<string>;
  dbQueryDuration: Histogram<string>;
};

declare global {
  var __metricsBundle: MetricsBundle | undefined;
}

function build(): MetricsBundle {
  const registry = new Registry();
  registry.setDefaultLabels({ service: 'job-board-web' });
  collectDefaultMetrics({ register: registry });

  const httpRequests = new Counter({
    name: 'http_requests_total',
    help: 'Total number of HTTP requests handled, labeled by method, route, and status.',
    labelNames: ['method', 'route', 'status'] as const,
    registers: [registry],
  });

  const httpDuration = new Histogram({
    name: 'http_request_duration_seconds',
    help: 'HTTP request latency in seconds, labeled by method and route.',
    labelNames: ['method', 'route'] as const,
    buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
    registers: [registry],
  });

  const httpInFlight = new Gauge({
    name: 'http_requests_in_flight',
    help: 'Number of HTTP requests currently being handled.',
    registers: [registry],
  });

  const dbQueries = new Counter({
    name: 'db_queries_total',
    help: 'Total database queries executed, labeled by operation and outcome.',
    labelNames: ['operation', 'outcome'] as const,
    registers: [registry],
  });

  const dbQueryDuration = new Histogram({
    name: 'db_query_duration_seconds',
    help: 'Database query latency in seconds, labeled by operation.',
    labelNames: ['operation'] as const,
    buckets: [0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
    registers: [registry],
  });

  return { registry, httpRequests, httpDuration, httpInFlight, dbQueries, dbQueryDuration };
}

export const metrics: MetricsBundle = globalThis.__metricsBundle ?? build();

if (process.env.NODE_ENV !== 'production') {
  globalThis.__metricsBundle = metrics;
}

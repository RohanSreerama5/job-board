import { Pool, type PoolConfig } from 'pg';

import { logger } from './logger';
import { metrics } from './metrics';

declare global {
  var __pgPool: Pool | undefined;
}

// Lazy pool construction. 
function buildPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL is required');
  }

  const config: PoolConfig = {
    connectionString,
    max: Number(process.env.PG_POOL_MAX ?? 20),
    min: Number(process.env.PG_POOL_MIN ?? 2),
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
    statement_timeout: 10_000,
    query_timeout: 10_000,
    application_name: 'job-board-web',
  };

  const pool = new Pool(config);
  pool.on('error', (err) => {
    logger.error({ err: err.message }, 'unexpected pg pool error');
  });
  return pool;
}

export function getPool(): Pool {
  if (globalThis.__pgPool) return globalThis.__pgPool;
  const pool = buildPool();
  globalThis.__pgPool = pool;
  return pool;
}

export async function withQueryMetrics<T>(
  operation: string,
  fn: () => Promise<T>,
): Promise<T> {
  const end = metrics.dbQueryDuration.startTimer({ operation });
  try {
    const result = await fn();
    metrics.dbQueries.inc({ operation, outcome: 'success' });
    return result;
  } catch (err) {
    metrics.dbQueries.inc({ operation, outcome: 'error' });
    throw err;
  } finally {
    end();
  }
}

export async function pingDatabase(): Promise<void> {
  await getPool().query('SELECT 1');
}

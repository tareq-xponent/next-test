import "server-only";

import { Pool, type QueryResult, type QueryResultRow } from "pg";

const globalForDb = globalThis as unknown as {
  pgPool?: Pool;
};

function getDatabaseUrl(): string {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error(
      "DATABASE_URL is not configured. Copy .env.example to .env.local and set your PostgreSQL connection string.",
    );
  }

  return databaseUrl;
}

/**
 * Return the singleton PostgreSQL connection pool.
 * Cached on globalThis to prevent creating extra pools during Next.js dev HMR.
 */
export function getDbPool(): Pool {
  if (!globalForDb.pgPool) {
    const pool = new Pool({
      connectionString: getDatabaseUrl(),
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    });

    pool.on("error", (error) => {
      console.error("Unexpected PostgreSQL pool error:", error);
    });

    globalForDb.pgPool = pool;
  }

  return globalForDb.pgPool;
}

/** Execute a parameterized SQL query against the shared connection pool. */
export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = [],
): Promise<QueryResult<T>> {
  return getDbPool().query<T>(text, params);
}

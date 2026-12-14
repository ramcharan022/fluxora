import './env.js';
import pg, { type PoolClient, type QueryResult } from 'pg';
import { AsyncLocalStorage } from 'node:async_hooks';
import { schema } from './schema.js';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is required. Set the Neon pooled PostgreSQL connection string in Render Environment.');
}

pg.types.setTypeParser(20, (v: string) => Number(v)); // int8 IDs and aggregate counts
pg.types.setTypeParser(1700, (v: string) => Number(v)); // decimal numbers in demo invoicing
pg.types.setTypeParser(1082, (v: string) => v); // DATE values stay YYYY-MM-DD strings
pg.types.setTypeParser(1114, (v: string) => v); // TIMESTAMP values stay strings for the view models

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 12000,
  ssl: { rejectUnauthorized: true }
});
pool.on('error', (err: Error) => console.error('Database pool idle connection error:', err.message));

const transactionContext = new AsyncLocalStorage<PoolClient>();
const sqlForPg = (sql: string) => {
  let n = 0;
  return sql.replace(/\?/g, () => '$' + (++n))
    .replace(/datetime\('now'\)/gi, "timezone('UTC',now())");
};
async function query(sql: string, values: unknown[] = []): Promise<QueryResult> {
  const conn = transactionContext.getStore();
  return (conn ?? pool).query(sqlForPg(sql), values);
}

export const db = {
  prepare(sql: string) {
    return {
      async get(...values: unknown[]) {
        const r = await query(sql, values);
        return r.rows[0] as any | undefined;
      },
      async all(...values: unknown[]) {
        const r = await query(sql, values);
        return r.rows as any[];
      },
      async run(...values: unknown[]) {
        // Preserve the old SQLite wrapper's lastInsertRowid behavior.
        const needsId = /^\s*INSERT\s+INTO\s+(?:users|invoices)\b/i.test(sql) && !/\bRETURNING\b/i.test(sql);
        const r = await query(needsId ? sql + ' RETURNING id' : sql, values);
        return { changes: r.rowCount ?? 0, lastInsertRowid: r.rows[0]?.id };
      }
    };
  },
  transaction<TArgs extends unknown[], R>(fn: (...args: TArgs) => Promise<R>) {
    return async (...args: TArgs): Promise<R> => {
      if (transactionContext.getStore()) return fn(...args);
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const result = await transactionContext.run(client, () => fn(...args));
        await client.query('COMMIT');
        return result;
      } catch (err) {
        await client.query('ROLLBACK').catch(() => {});
        throw err;
      } finally {
        client.release();
      }
    };
  },
  async initialize() {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('SELECT pg_advisory_xact_lock($1::bigint)', ['7421904468715323121']);
      await client.query(schema);
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  },
  async ping() {
    await query('SELECT 1');
  },
  async close() {
    await pool.end();
  }
};

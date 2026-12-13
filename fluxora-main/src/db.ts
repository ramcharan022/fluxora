import './env.js';
import pg, { type PoolClient, type QueryResult } from 'pg';
import { AsyncLocalStorage } from 'node:async_hooks';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is required. Set the Neon pooled PostgreSQL connection string in Render Environment.');
}

pg.types.setTypeParser(20, (v: string) => Number(v)); // int8 IDs and aggregate counts
pg.types.setTypeParser(1700, (v: string) => Number(v)); // decimal numbers in demo invoicing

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
    .replace(/datetime\('now'\)/gi, "to_char(timezone('UTC',now()),'YYYY-MM-DD HH24:MI:SS')");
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
  async ping() {
    await query('SELECT 1');
  },
  async close() {
    await pool.end();
  }
};

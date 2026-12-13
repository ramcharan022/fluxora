import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
if (existsSync('.env')) loadEnvFile('.env');
if (!process.env.APP_URL && process.env.RENDER_EXTERNAL_URL) process.env.APP_URL = process.env.RENDER_EXTERNAL_URL;
if (process.env.NODE_ENV === 'production') {
  for (const key of ['SESSION_SECRET', 'CRON_SECRET']) {
    if (!process.env[key] || process.env[key] === 'change-me' || process.env[key]!.length < 24) throw new Error(`Set a secure ${key} before starting production.`);
  }
  if (process.env.SEED_TEST_ACCOUNT === 'true' && (!process.env.SEED_PASSWORD || process.env.SEED_PASSWORD === 'ChaseIt#Demo2026!')) throw new Error('Set a private demo password.');
}

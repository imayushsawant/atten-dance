import 'dotenv/config';
import { fileURLToPath } from 'node:url';
import { Client } from 'pg';
import { applyMigrations } from '../server/db/migrations.js';

async function main() {
  const environment = process.env.VERCEL_ENV;
  if (process.argv.includes('--vercel')) {
    if (environment === 'preview' || environment === 'development') {
      console.log('Skipping production database migrations for the ' + environment + ' build.');
      return;
    }
    if (environment !== 'production') {
      throw new Error('VERCEL_ENV must be set to run the Vercel migration gate.');
    }
  }

  const connectionString = process.env.MIGRATION_DATABASE_URL || process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('Set MIGRATION_DATABASE_URL or DATABASE_URL for database migrations.');
  }
  const client = new Client({
    connectionString,
    connectionTimeoutMillis: 10_000,
    application_name: 'atten-dance-migrations',
    ssl: environment === 'production' || process.env.NODE_ENV === 'production'
      ? { rejectUnauthorized: false }
      : undefined,
  });
  try {
    try {
      await client.connect();
    } catch (error) {
      const code = error && typeof error === 'object' && 'code' in error ? ' (' + error.code + ')' : '';
      throw new Error('Could not connect to the migration database' + code + '.', { cause: error });
    }
    const folder = fileURLToPath(new URL('../migrations', import.meta.url));
    const { applied, adoptedBaseline } = await applyMigrations(client, folder);
    if (adoptedBaseline) console.log('Recorded the baseline for the existing database.');
    console.log('Applied ' + applied + ' pending database migration(s). Schema verified.');
  } finally {
    await client.end();
  }
}

main().catch(error => {
  console.error('Database migration gate failed:', error.message);
  process.exitCode = 1;
});

import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { getTableConfig, PgTable } from 'drizzle-orm/pg-core';
import type { Client } from 'pg';
import * as schema from './schema.js';

type Column = { name: string; type: string; notNull: boolean };
type Table = { name: string; columns: Column[] };

function readMigrations(folder: string) {
  const journal = JSON.parse(readFileSync(join(folder, 'meta', '_journal.json'), 'utf8')) as {
    entries: { tag: string; idx: number }[];
  };
  const files = readdirSync(folder).filter(name => name.endsWith('.sql')).sort();
  const tags = journal.entries.map(entry => entry.tag);
  if (!tags.length || tags[0] !== '0000_baseline' ||
      journal.entries.some((entry, index) => entry.idx !== index || !/^\d{4}_[\w-]+$/.test(entry.tag)) ||
      files.join('\n') !== tags.map(tag => tag + '.sql').join('\n')) {
    throw new Error('Migration SQL files and the Drizzle journal must match in order.');
  }
  return tags.map(tag => {
    const sql = readFileSync(join(folder, tag + '.sql'), 'utf8').replaceAll('\r\n', '\n');
    if (!sql.trim()) throw new Error('Empty migration ' + tag);
    return { tag, sql, hash: createHash('sha256').update(sql).digest('hex') };
  });
}

async function readColumns(client: Client) {
  const { rows } = await client.query<Column & { table: string }>(`
    SELECT c.relname AS "table", a.attname AS name,
           pg_catalog.format_type(a.atttypid, a.atttypmod) AS type, a.attnotnull AS "notNull"
    FROM pg_catalog.pg_attribute a
    JOIN pg_catalog.pg_class c ON c.oid = a.attrelid
    JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p')
      AND a.attnum > 0 AND NOT a.attisdropped
  `);
  return new Map(rows.map(column => [column.table + '.' + column.name, column]));
}

function verifyColumns(required: Table[], actual: Awaited<ReturnType<typeof readColumns>>) {
  for (const table of required) {
    for (const column of table.columns) {
      const name = table.name + '.' + column.name;
      const found = actual.get(name);
      const type = column.type.replace(/^timestamp(\(\d+\))?$/, 'timestamp$1 without time zone');
      if (!found || found.type !== type || found.notNull !== column.notNull) {
        throw new Error('Database column is missing or does not match the schema: public.' + name);
      }
    }
  }
}

export async function applyMigrations(client: Client, folder: string) {
  const migrations = readMigrations(folder);
  let step = 'migration setup';
  await client.query('BEGIN ISOLATION LEVEL READ COMMITTED');
  try {
    await client.query("SET LOCAL search_path = public");
    await client.query("SET LOCAL lock_timeout = '10s'");
    await client.query("SET LOCAL statement_timeout = '120s'");
    await client.query("SELECT pg_advisory_xact_lock(412068370, 1163289060)");
    await client.query('CREATE SCHEMA IF NOT EXISTS atten_dance_migrations');
    await client.query(`
      CREATE TABLE IF NOT EXISTS atten_dance_migrations.history (
        position integer PRIMARY KEY,
        tag text NOT NULL UNIQUE,
        hash text NOT NULL,
        applied_at timestamptz NOT NULL DEFAULT now()
      )
    `);
    const { rows: history } = await client.query<{ position: number; tag: string; hash: string }>(
      'SELECT position, tag, hash FROM atten_dance_migrations.history ORDER BY position',
    );
    for (const [index, applied] of history.entries()) {
      const expected = migrations[index];
      if (applied.position !== index || expected?.tag !== applied.tag || expected.hash !== applied.hash) {
        throw new Error('Migration history differs from this checkout at ' + applied.tag);
      }
    }

    let adoptBaseline = false;
    if (!history.length) {
      step = 'existing schema verification';
      const snapshot = JSON.parse(readFileSync(join(folder, 'meta', '0000_snapshot.json'), 'utf8')) as {
        tables: Record<string, { name: string; columns: Record<string, Column> }>;
      };
      const baseline = Object.values(snapshot.tables).map(table => ({
        name: table.name, columns: Object.values(table.columns),
      }));
      const actual = await readColumns(client);
      adoptBaseline = baseline.some(table => table.columns.some(column => actual.has(table.name + '.' + column.name)));
      if (adoptBaseline) verifyColumns(baseline, actual);
    }

    for (let index = history.length; index < migrations.length; index++) {
      const migration = migrations[index];
      step = migration.tag;
      if (!(index === 0 && adoptBaseline)) await client.query(migration.sql);
      await client.query(
        'INSERT INTO atten_dance_migrations.history (position, tag, hash) VALUES ($1, $2, $3)',
        [index, migration.tag, migration.hash],
      );
    }
    step = 'application schema verification';
    const tables = Object.values(schema).filter(table => table instanceof PgTable).map(table => {
      const config = getTableConfig(table);
      return {
        name: config.name,
        columns: config.columns.map(column => ({
          name: column.name, type: column.getSQLType(), notNull: column.notNull,
        })),
      };
    });
    await verifyColumns(tables, await readColumns(client));
    step = 'commit';
    await client.query('COMMIT');
    return { applied: migrations.length - history.length - Number(adoptBaseline), adoptedBaseline: adoptBaseline };
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    const reason = error && typeof error === 'object' && 'code' in error
      ? 'PostgreSQL error ' + error.code
      : error instanceof Error ? error.message : 'Unknown error';
    throw new Error(step + ' failed. ' + reason, { cause: error });
  }
}

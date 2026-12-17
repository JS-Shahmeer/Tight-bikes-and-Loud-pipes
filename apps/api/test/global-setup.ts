/** Creates the test database if needed and applies migrations once per run. */
import { Client } from 'pg';
import { createDb, runMigrations } from '../src/db/client';

export const TEST_DB_URL = process.env.TEST_DATABASE_URL ?? 'postgres://postgres@127.0.0.1:5432/tblp_test';

export default async function setup() {
  const url = new URL(TEST_DB_URL);
  const name = url.pathname.slice(1);
  const admin = new Client({ connectionString: Object.assign(new URL(url), { pathname: '/postgres' }).toString() });
  await admin.connect();
  const { rowCount } = await admin.query('select 1 from pg_database where datname = $1', [name]);
  if (!rowCount) await admin.query(`create database "${name}"`);
  await admin.end();

  const { db, pool } = createDb(TEST_DB_URL);
  await runMigrations(db);
  await pool.end();
}

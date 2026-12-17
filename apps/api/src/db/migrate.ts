/** `npm run db:migrate -w api`: applies pending migrations from ./drizzle. */
import { loadConfig } from '../config';
import { createDb, runMigrations } from './client';

const { db, pool } = createDb(loadConfig().DATABASE_URL);
await runMigrations(db);
await pool.end();
console.log('Migrations applied.');

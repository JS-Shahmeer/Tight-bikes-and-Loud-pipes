import { createApp } from './app';
import { loadConfig } from './config';
import { createDb, runMigrations } from './db/client';

const config = loadConfig();
const { db, pool } = createDb(config.DATABASE_URL);
await runMigrations(db);
const app = await createApp({ config, db, pool });
await app.listen(config.PORT);
console.log(`API listening on :${config.PORT} (SMS: ${config.SMS_PROVIDER})`);

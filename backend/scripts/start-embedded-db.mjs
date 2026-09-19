import EmbeddedPostgres from 'embedded-postgres';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbDir = path.resolve(__dirname, '../.pgdata');

async function main() {
  console.log('Starting Embedded PostgreSQL in', dbDir);
  const pg = new EmbeddedPostgres({
    databaseDir: dbDir,
    user: 'postgres',
    password: 'change_me',
    port: 5432,
    persistent: true,
    initdbFlags: ['--encoding=UTF8', '--locale=C'],
  });

  try {
    await pg.initialise();
    console.log('Initialized database cluster');
  } catch (err) {
    console.log('Cluster already initialized or:', err.message);
  }

  await pg.start();
  console.log('PostgreSQL server started on port 5432');

  try {
    await pg.createDatabase('apsacs');
    console.log('Database "apsacs" created successfully');
  } catch (err) {
    console.log('Database "apsacs" status:', err.message);
  }

  console.log('PostgreSQL is ready for connections.');
}

main().catch(err => {
  console.error('Embedded Postgres failed:', err);
  process.exit(1);
});

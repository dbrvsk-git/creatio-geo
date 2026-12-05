// Spustí db/schema.sql proti DATABASE_URL (načte .env.local přes `node --env-file`).
import { readFile } from 'node:fs/promises';
import { neon } from '@neondatabase/serverless';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('Chybí DATABASE_URL (spusť `vercel env pull` nebo doplň .env.local).');
  process.exit(1);
}

const sql = neon(url);
const schema = await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8');

// Neon HTTP driver pouští jeden příkaz na dotaz, proto schéma rozdělíme podle středníků.
const statements = schema
  .split('\n')
  .filter((line) => !line.trim().startsWith('--'))
  .join('\n')
  .split(';')
  .map((s) => s.trim())
  .filter(Boolean);

for (const statement of statements) {
  await sql.query(statement);
}
console.log(`Hotovo: ${statements.length} příkazů.`);

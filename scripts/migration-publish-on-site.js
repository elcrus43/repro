/* global process */
import { neon } from '@neondatabase/serverless';
import dotenv from 'dotenv';

dotenv.config({ path: '.env' });

const sql = neon(process.env.NEON_DATABASE_URL);

async function run() {
  console.log('Adding publish_on_site column to properties...');
  await sql.query(`
    ALTER TABLE properties
    ADD COLUMN IF NOT EXISTS publish_on_site BOOLEAN DEFAULT FALSE;
  `);
  await sql.query(`
    CREATE INDEX IF NOT EXISTS idx_properties_publish_on_site
    ON properties (publish_on_site)
    WHERE publish_on_site = TRUE;
  `);
  console.log('Done: publish_on_site column and partial index ready.');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

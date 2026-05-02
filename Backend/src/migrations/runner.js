import mysql from 'mysql2/promise';
import { env } from '../config/env.js';

async function runMigrations() {
  const connection = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    database: env.db.name,
  });

  try {
    console.log('Running migrations...');

    // Migration: Make Officer_Invitations.category nullable
    await connection.execute(`
      ALTER TABLE Officer_Invitations
      MODIFY COLUMN category VARCHAR(120) NULL
    `);
    console.log('✓ Migration: Make Officer_Invitations.category nullable');

    console.log('\nAll migrations completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error.message);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

runMigrations();

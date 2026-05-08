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

    const [complaintColumns] = await connection.execute(
      `
        SELECT COLUMN_NAME
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'Complaint'
          AND COLUMN_NAME IN ('resolutionNote', 'resolutionImageUrl')
      `,
      [env.db.name]
    );
    const existingComplaintColumns = new Set(complaintColumns.map((column) => column.COLUMN_NAME));

    if (!existingComplaintColumns.has('resolutionNote')) {
      await connection.execute(`
        ALTER TABLE Complaint
        ADD COLUMN resolutionNote TEXT NULL
      `);
      console.log('Migration: Add Complaint.resolutionNote');
    }

    if (!existingComplaintColumns.has('resolutionImageUrl')) {
      await connection.execute(`
        ALTER TABLE Complaint
        ADD COLUMN resolutionImageUrl VARCHAR(255) NULL
      `);
      console.log('Migration: Add Complaint.resolutionImageUrl');
    }

    console.log('\nAll migrations completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error.message);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

runMigrations();

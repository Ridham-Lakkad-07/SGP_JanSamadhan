import http from 'http';
import { app } from './app.js';
import { env } from './config/env.js';
import { verifyMailerConnection } from './config/mailer.js';
import { ensureDefaultAdmin, ensureDefaultCitizen, ensureDefaultOfficer, initializeDatabase } from './models/index.js';

const start = async () => {
  try {
    await initializeDatabase();
    await ensureDefaultAdmin();
    await ensureDefaultOfficer();
    await ensureDefaultCitizen();
    await verifyMailerConnection();

    const server = http.createServer(app);

    server.on('error', (error) => {
      if (error?.code === 'EADDRINUSE') {
        console.error(`Port ${env.port} is already in use.`);
        console.error(`Another backend instance is likely running on http://localhost:${env.port}.`);
        console.error('Stop the existing process or change PORT in Backend/.env before starting again.');
        process.exit(1);
      }

      throw error;
    });

    server.listen(env.port, () => {
      console.log(`Server running at http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);

    if (error?.name === 'SequelizeConnectionRefusedError' || error?.original?.code === 'ECONNREFUSED') {
      console.error('\nDatabase connection was refused. Check the following:');
      console.error(`1) MySQL server is running on ${env.db.host}:${env.db.port}`);
      console.error(`2) Database '${env.db.name}' exists`);
      console.error(`3) Credentials in Backend/.env are correct (DB_USER / DB_PASSWORD)`);
      console.error('4) If using Windows MySQL service, run: net start MySQL80');
    }

    process.exit(1);
  }
};

start();

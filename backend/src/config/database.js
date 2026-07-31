const { Sequelize } = require('sequelize');
const { Client } = require('pg');
require('dotenv').config();

const dbName = process.env.DB_NAME;
const dbUser = process.env.DB_USER;
const dbPassword = process.env.DB_PASSWORD;
const dbHost = process.env.DB_HOST || 'localhost';
const dbPort = parseInt(process.env.DB_PORT || '5432', 10);

if (!dbName || !dbUser || !dbPassword) {
  console.error('[Error] Missing database config! Please define DB_NAME, DB_USER, and DB_PASSWORD inside the backend .env file.');
  process.exit(1);
}

/**
 * Checks if the target database exists. If not, attempts to create it.
 * Uses a retry loop to handle cases where Postgres is still booting.
 */
async function ensureDatabaseExists(retries = 5, delay = 2000) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    const client = new Client({
      user: dbUser,
      password: dbPassword,
      host: dbHost,
      port: dbPort,
      database: 'postgres'
    });

    try {
      await client.connect();
      const res = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [dbName]);

      if (res.rowCount === 0) {
        console.log(`[Database] Database "${dbName}" does not exist. Attempting creation...`);
        await client.query(`CREATE DATABASE "${dbName}"`);
        console.log(`[Database] Database "${dbName}" created successfully.`);
      } else {
        console.log(`[Database] Database "${dbName}" exists.`);
      }

      await client.end();
      return; // Database exists or created, exit function
    } catch (err) {
      console.warn(`[Database] Connection attempt ${attempt}/${retries} failed: ${err.message}`);
      try {
        await client.end();
      } catch (e) {
        // Ignore end error
      }

      if (attempt === retries) {
        console.error(`[Database] Max retries reached. Could not verify/create database "${dbName}".`);
        throw err;
      }

      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}

// Configure Sequelize with Connection Pooling & Logging
const sequelize = new Sequelize(dbName, dbUser, dbPassword, {
  host: dbHost,
  port: dbPort,
  dialect: 'postgres',
  logging: process.env.NODE_ENV === 'development'
    ? (msg) => console.log(`[Sequelize Query] ${msg}`)
    : false,
  pool: {
    max: 10,             // Maximum number of connections in pool
    min: 2,              // Minimum number of connections in pool
    acquire: 30000,      // Maximum time, in milliseconds, that pool will try to get connection before throwing error
    idle: 10000          // Maximum time, in milliseconds, that a connection can be idle before being released
  },
  define: {
    timestamps: false
  }
});

// Setup pooling activity logging
sequelize.addHook('afterConnect', (connection) => {
  console.log('[Sequelize Pool] New client connection established.');
});

sequelize.addHook('afterDisconnect', (connection) => {
  console.log('[Sequelize Pool] Client connection released/disconnected.');
});

module.exports = {
  sequelize,
  ensureDatabaseExists
};

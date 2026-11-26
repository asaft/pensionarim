// Database settings for sequelize-cli (migrations). Reads the same DB_* variables as
// database.module.ts, from apps/server/.env when it exists.
const fs = require('node:fs');

if (fs.existsSync('.env')) {
  process.loadEnvFile('.env');
}

const config = {
  dialect: 'postgres',
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USER ?? 'postgres',
  password: process.env.DB_PASSWORD ?? 'postgres',
  database: process.env.DB_NAME ?? 'pensionerim',
  migrationStorageTableName: 'sequelize_meta',
  logging: process.env.DB_LOGGING === 'true' ? console.log : false,
};

module.exports = { development: config, test: config, production: config };

const mysql = require('mysql2/promise');
const { logInfo, logError } = require('../core/logger');

let db;

async function initDatabase() {
  db = await mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT || 3306),
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });

  await db.query('SELECT 1');
  logInfo('MySQL connected successfully.');
}

module.exports = {
  initDatabase,
  get db() {
    if (!db) {
      logError('Database pool not initialized yet.');
    }
    return db;
  },
};

const { db } = require('./connection');

async function findUserByUsername(username) {
  const [rows] = await db.query('SELECT * FROM users WHERE username = ? LIMIT 1', [username]);
  return rows[0] || null;
}

async function findUserById(id) {
  const [rows] = await db.query('SELECT * FROM users WHERE id = ? LIMIT 1', [id]);
  return rows[0] || null;
}

async function createUser(username, passwordHash) {
  const [result] = await db.query(
    'INSERT INTO users (username, password, money, level, experience, job, created_at) VALUES (?, ?, 1000, 1, 0, ?, NOW())',
    [username, passwordHash, 'Unemployed'],
  );
  return result.insertId;
}

async function updateUserFinancialData(userId, money) {
  await db.query('UPDATE users SET money = ? WHERE id = ?', [money, userId]);
}

async function updateUserCoreStats(userId, level, experience, job) {
  await db.query('UPDATE users SET level = ?, experience = ?, job = ? WHERE id = ?', [
    level,
    experience,
    job,
    userId,
  ]);
}

module.exports = {
  findUserByUsername,
  findUserById,
  createUser,
  updateUserFinancialData,
  updateUserCoreStats,
};

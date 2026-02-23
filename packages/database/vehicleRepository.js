const { db } = require('./connection');

async function createVehicle(ownerId, model, position, rotation) {
  const [result] = await db.query(
    `INSERT INTO vehicles (owner_id, model, position_x, position_y, position_z, rotation)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [ownerId, model, position.x, position.y, position.z, rotation],
  );
  return result.insertId;
}

async function getVehiclesByOwner(ownerId) {
  const [rows] = await db.query('SELECT * FROM vehicles WHERE owner_id = ?', [ownerId]);
  return rows;
}

module.exports = {
  createVehicle,
  getVehiclesByOwner,
};

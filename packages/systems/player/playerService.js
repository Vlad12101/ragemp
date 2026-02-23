const { getVehiclesByOwner } = require('../../database/vehicleRepository');
const { chatInfo } = require('../../core/chat');

async function showStats(player) {
  const userId = player.getVariable('userId');
  const vehicles = userId ? await getVehiclesByOwner(userId) : [];

  chatInfo(player, `Username: ${player.name}`);
  chatInfo(player, `Money: $${player.getVariable('money') || 0}`);
  chatInfo(player, `Level: ${player.getVariable('level') || 1}`);
  chatInfo(player, `Experience: ${player.getVariable('experience') || 0}`);
  chatInfo(player, `Job: ${player.getVariable('job') || 'Unemployed'}`);
  chatInfo(player, `Vehicles: ${vehicles.length}`);
}

async function savePlayerOnQuit(player) {
  if (!player || !player.getVariable('loggedIn')) return;
  await player.save();
}

module.exports = {
  showStats,
  savePlayerOnQuit,
};

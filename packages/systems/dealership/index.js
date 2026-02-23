const { registerCommand } = require('../../core/commands');
const {
  ensureDealershipMarker,
  listAvailableVehicles,
  buyVehicle,
  showPlayerCars,
  spawnCar,
} = require('./dealershipService');

function loadDealershipSystem() {
  ensureDealershipMarker();

  registerCommand('dealership', (player) => {
    listAvailableVehicles(player);
  });

  registerCommand('buycar', async (player, args) => {
    await buyVehicle(player, args[0]);
  });

  registerCommand('mycars', async (player) => {
    await showPlayerCars(player);
  });

  registerCommand('spawncar', async (player, args) => {
    await spawnCar(player, args[0]);
  });
}

module.exports = {
  loadDealershipSystem,
};

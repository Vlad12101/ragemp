const { VEHICLES_FOR_SALE, DEALERSHIP_MARKER_POS } = require('../../core/constants');
const { chatError, chatInfo, chatSuccess } = require('../../core/chat');
const { createVehicle, getVehiclesByOwner } = require('../../database/vehicleRepository');

function ensureDealershipMarker() {
  mp.markers.new(
    1,
    new mp.Vector3(DEALERSHIP_MARKER_POS.x, DEALERSHIP_MARKER_POS.y, DEALERSHIP_MARKER_POS.z - 1),
    1.5,
    {
      color: [0, 255, 127, 120],
      visible: true,
      dimension: 0,
    },
  );
}

function listAvailableVehicles(player) {
  chatInfo(player, 'Vehicule disponibile:');
  VEHICLES_FOR_SALE.forEach((vehicle) => {
    player.outputChatBox(`!{#f7d358}${vehicle.model} - $${vehicle.price}`);
  });
  chatInfo(player, 'Folosește /buycar [model] pentru cumpărare.');
}

async function buyVehicle(player, modelName) {
  const entry = VEHICLES_FOR_SALE.find((item) => item.model.toLowerCase() === (modelName || '').toLowerCase());
  if (!entry) {
    chatError(player, 'Model invalid. Folosește /dealership pentru listă.');
    return;
  }

  if (!player.removeMoney(entry.price)) {
    chatError(player, 'Nu ai suficienți bani.');
    return;
  }

  const pos = player.position;
  const vehicleId = await createVehicle(player.getVariable('userId'), entry.model, pos, player.heading || 0);

  mp.vehicles.new(mp.joaat(entry.model), new mp.Vector3(pos.x + 2, pos.y, pos.z), {
    heading: player.heading || 0,
    numberPlate: `ID${vehicleId}`,
    color: [[255, 255, 255], [255, 255, 255]],
  });

  chatSuccess(player, `Ai cumpărat ${entry.model} pentru $${entry.price}.`);
}

async function showPlayerCars(player) {
  const vehicles = await getVehiclesByOwner(player.getVariable('userId'));
  if (!vehicles.length) {
    chatInfo(player, 'Nu ai vehicule.');
    return;
  }

  chatInfo(player, 'Vehiculele tale:');
  vehicles.forEach((vehicle) => {
    player.outputChatBox(`!{#87ceeb}ID ${vehicle.id} | ${vehicle.model}`);
  });
}

async function spawnCar(player, vehicleIdRaw) {
  const vehicleId = Number(vehicleIdRaw);
  if (!Number.isInteger(vehicleId)) {
    chatError(player, 'ID vehicul invalid.');
    return;
  }

  const vehicles = await getVehiclesByOwner(player.getVariable('userId'));
  const ownedVehicle = vehicles.find((v) => v.id === vehicleId);
  if (!ownedVehicle) {
    chatError(player, 'Vehiculul nu există sau nu îți aparține.');
    return;
  }

  const pos = player.position;
  mp.vehicles.new(mp.joaat(ownedVehicle.model), new mp.Vector3(pos.x + 3, pos.y, pos.z), {
    heading: player.heading || 0,
    numberPlate: `OWN${ownedVehicle.id}`,
    color: [[0, 0, 0], [255, 255, 255]],
  });

  chatSuccess(player, `Vehiculul ${ownedVehicle.model} a fost spawnat.`);
}

module.exports = {
  ensureDealershipMarker,
  listAvailableVehicles,
  buyVehicle,
  showPlayerCars,
  spawnCar,
};

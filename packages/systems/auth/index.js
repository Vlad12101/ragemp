const { openAuthForPlayer, handleRegister, handleLogin, setAuthState } = require('./authService');
const { logError } = require('../../core/logger');

function loadAuthSystem() {
  mp.events.add('playerJoin', async (player) => {
    try {
      await openAuthForPlayer(player);
    } catch (error) {
      logError(`Failed to open auth UI: ${error.stack || error.message}`);
      player.kick('Auth initialization failed.');
    }
  });

  mp.events.add('auth:submitRegister', async (player, payload) => {
    try {
      await handleRegister(player, payload);
    } catch (error) {
      logError(`Register error: ${error.stack || error.message}`);
      player.call('auth:response', [{ ok: false, message: 'Eroare internă la register.' }]);
    }
  });

  mp.events.add('auth:submitLogin', async (player, payload) => {
    try {
      await handleLogin(player, payload);
    } catch (error) {
      logError(`Login error: ${error.stack || error.message}`);
      player.call('auth:response', [{ ok: false, message: 'Eroare internă la login.' }]);
    }
  });

  // Anti bypass hooks while auth is active.
  mp.events.add('playerEnterVehicle', (player) => {
    if (player.getVariable('authLocked')) setAuthState(player, true);
  });

  mp.events.add('playerWeaponChange', (player) => {
    if (player.getVariable('authLocked')) setAuthState(player, true);
  });

  setInterval(() => {
    mp.players.forEach((player) => {
      if (player.getVariable('authLocked')) {
        player.freezePosition(true);
      }
    });
  }, 1000);
}

module.exports = {
  loadAuthSystem,
};

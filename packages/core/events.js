const { clearPlayerSecurityState } = require('./security');
const { savePlayerOnQuit } = require('../systems/player/playerService');
const { setupCommandListener } = require('./commands');

function registerCoreEvents() {
  setupCommandListener();

  mp.events.add('playerQuit', async (player) => {
    try {
      await savePlayerOnQuit(player);
    } catch (error) {
      mp.console.logError(`[QUIT SAVE ERROR] ${error.stack || error.message}`);
    } finally {
      clearPlayerSecurityState(player);
    }
  });
}

module.exports = {
  registerCoreEvents,
};

const { registerCommand } = require('../../core/commands');
const { showStats } = require('./playerService');

function loadPlayerSystem() {
  registerCommand('stats', async (player) => {
    await showStats(player);
  });

  registerCommand('save', async (player) => {
    await player.save();
    player.outputChatBox('!{#00ff7f}[SUCCESS] Datele au fost salvate manual.');
  });
}

module.exports = {
  loadPlayerSystem,
};

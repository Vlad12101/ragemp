const { registerCommand } = require('../../core/commands');
const { selectJob, startJob, stopJob } = require('./jobService');
const { chatInfo } = require('../../core/chat');

function loadJobSystem() {
  registerCommand('job', (player, args) => {
    const selected = args[0];
    if (!selected) {
      chatInfo(player, 'Alege job cu /job [Miner|Fisherman|Delivery].');
      return;
    }
    selectJob(player, selected);
  });

  registerCommand('startjob', (player) => {
    startJob(player);
  });

  registerCommand('stopjob', (player) => {
    stopJob(player);
  });
}

module.exports = {
  loadJobSystem,
};

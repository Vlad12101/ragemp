const { COMMAND_SPAM_COOLDOWN_MS } = require('./constants');

const commandTimestamps = new Map();
const authActionTimestamps = new Map();

function isValidPlayer(player) {
  return !!player && Number.isInteger(player.id);
}

function canUseCommand(player) {
  if (!isValidPlayer(player)) return false;

  const key = player.id;
  const now = Date.now();
  const last = commandTimestamps.get(key) || 0;

  if (now - last < COMMAND_SPAM_COOLDOWN_MS) {
    return false;
  }

  commandTimestamps.set(key, now);
  return true;
}

function canUseAuthAction(player, cooldownMs = 1500) {
  if (!isValidPlayer(player)) return false;

  const key = player.id;
  const now = Date.now();
  const last = authActionTimestamps.get(key) || 0;

  if (now - last < cooldownMs) return false;

  authActionTimestamps.set(key, now);
  return true;
}

function clearPlayerSecurityState(player) {
  if (!isValidPlayer(player)) return;
  commandTimestamps.delete(player.id);
  authActionTimestamps.delete(player.id);
}

module.exports = {
  canUseCommand,
  canUseAuthAction,
  clearPlayerSecurityState,
};

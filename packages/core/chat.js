function chatInfo(player, message) {
  if (!player) return;
  player.outputChatBox(`!{#00bfff}[INFO] ${message}`);
}

function chatSuccess(player, message) {
  if (!player) return;
  player.outputChatBox(`!{#00ff7f}[SUCCESS] ${message}`);
}

function chatError(player, message) {
  if (!player) return;
  player.outputChatBox(`!{#ff4c4c}[ERROR] ${message}`);
}

module.exports = {
  chatInfo,
  chatSuccess,
  chatError,
};

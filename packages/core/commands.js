const { chatError } = require('./chat');
const { canUseCommand } = require('./security');

const commandMap = new Map();

function registerCommand(commandName, handler, options = {}) {
  commandMap.set(commandName.toLowerCase(), {
    handler,
    requiresAuth: options.requiresAuth ?? true,
  });
}

function parseCommand(rawText) {
  const parts = rawText.trim().split(/\s+/);
  const command = parts.shift().slice(1).toLowerCase();
  return { command, args: parts };
}

function setupCommandListener() {
  mp.events.add('playerCommand', (player, rawText) => {
    try {
      if (!canUseCommand(player)) {
        chatError(player, 'Nu trimite comenzi prea rapid.');
        return;
      }

      if (!rawText?.startsWith('/')) return;

      if (!player.getVariable('loggedIn')) {
        chatError(player, 'Autentifică-te din UI pentru a folosi comenzi.');
        return;
      }

      const { command, args } = parseCommand(rawText);
      const commandData = commandMap.get(command);

      if (!commandData) {
        chatError(player, `Comanda /${command} nu există.`);
        return;
      }

      if (commandData.requiresAuth && !player.getVariable('loggedIn')) {
        chatError(player, 'Trebuie să fii logat pentru a folosi această comandă.');
        return;
      }

      commandData.handler(player, args);
    } catch (error) {
      chatError(player, 'A apărut o eroare la executarea comenzii.');
      mp.console.logError(`[COMMAND ERROR] ${error.stack || error.message}`);
    }
  });
}

module.exports = {
  registerCommand,
  setupCommandListener,
};

require('dotenv').config();

const { initDatabase, db } = require('./packages/database/connection');
const { setupPlayerExtensions } = require('./packages/core/playerExtensions');
const { registerCoreEvents } = require('./packages/core/events');
const { loadAuthSystem } = require('./packages/systems/auth');
const { loadJobSystem } = require('./packages/systems/jobs');
const { loadDealershipSystem } = require('./packages/systems/dealership');
const { loadPlayerSystem } = require('./packages/systems/player');
const { logInfo, logError } = require('./packages/core/logger');

async function bootstrap() {
  try {
    await initDatabase();
    setupPlayerExtensions();

    registerCoreEvents();
    loadPlayerSystem();
    loadAuthSystem();
    loadJobSystem();
    loadDealershipSystem();

    logInfo('Server bootstrap completed successfully.');
  } catch (error) {
    logError(`Fatal bootstrap error: ${error.stack || error.message}`);
  }
}

bootstrap();

process.on('unhandledRejection', (reason) => {
  logError(`Unhandled rejection: ${reason?.stack || reason}`);
});

process.on('uncaughtException', (error) => {
  logError(`Uncaught exception: ${error.stack || error.message}`);
});

process.on('SIGINT', async () => {
  try {
    await db.end();
  } catch (e) {
    logError(`Error closing DB: ${e.message}`);
  }
  process.exit(0);
});

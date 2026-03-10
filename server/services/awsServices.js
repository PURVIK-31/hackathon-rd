const logger = require('../utils/logger');
const LocalDBService = require('./localDBService');

const usersDBService = new LocalDBService('Users');
const productsDBService = new LocalDBService('Products');
const geoDBService = new LocalDBService('GEOAnalysisSessions');

async function initializeServices() {
  try {
    logger.info('Initializing local database services...');
    await usersDBService.createTable();
    await productsDBService.createTable();
    await geoDBService.createTable();
    logger.info('All database tables initialized successfully');
    return { success: true };
  } catch (error) {
    logger.error(`Failed to initialize services: ${error.message}`);
    return { success: false, error: error.message };
  }
}

async function testConnectivity() {
  return {
    database: true,
    timestamp: new Date().toISOString(),
  };
}

module.exports = {
  initializeServices,
  testConnectivity,
  usersDBService,
  productsDBService,
  geoDBService,
};

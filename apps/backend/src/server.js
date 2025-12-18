/**
 * Application Server Entry Point
 * Validates environment, connects to database, and starts Express server
 */

import app from './app.js';
import { validateEnvironment, getConfig } from './config/env.js';
import * as db from './db/pool.js';

const config = getConfig();

async function startServer() {
  try {
    // Validate environment variables
    validateEnvironment();

    // Connect to database
    await db.connect();

    // Start Express server
    const server = app.listen(config.port, () => {
      console.log(`\n✅ Server is running on port ${config.port}`);
      console.log(`📱 Health check: http://localhost:${config.port}/health`);
      console.log(`🌐 API endpoint: http://localhost:${config.port}/api/hello`);
      console.log(`📋 Application: ${config.appName}\n`);
    });

    // Graceful shutdown
    const gracefulShutdown = async () => {
      console.log('\n🛑 Shutting down gracefully...');

      server.close(async () => {
        await db.disconnect();
        console.log('✅ Server closed');
        process.exit(0);
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        console.error('❌ Forced shutdown');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', gracefulShutdown);
    process.on('SIGINT', gracefulShutdown);
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();

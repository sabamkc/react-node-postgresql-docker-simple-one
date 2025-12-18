/**
 * Health Check Route
 * Checks application and database connectivity
 */

import express from 'express';
import * as db from '../db/pool.js';

const router = express.Router();

/**
 * GET /health
 * Returns health status including database connectivity
 */
router.get('/health', async (req, res) => {
  try {
    const isConnected = await db.testConnection();

    const response = {
      status: isConnected ? 'ok' : 'error',
      db: isConnected,
      timestamp: new Date().toISOString()
    };

    const statusCode = isConnected ? 200 : 503;
    return res.status(statusCode).json(response);
  } catch (error) {
    console.error('Health check error:', error.message);
    return res.status(503).json({
      status: 'error',
      db: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

export default router;

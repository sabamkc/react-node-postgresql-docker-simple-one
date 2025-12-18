/**
 * Hello API Route
 * Returns app name and latest greeting from database
 */

import express from 'express';
import * as db from '../db/pool.js';
import { getConfig } from '../config/env.js';

const router = express.Router();
const config = getConfig();

/**
 * GET /api/hello
 * Returns application name and latest greeting from database
 */
router.get('/api/hello', async (req, res) => {
  try {
    // Fetch latest greeting from database
    const result = await db.query(
      'SELECT id, message, created_at FROM greetings ORDER BY created_at DESC LIMIT 1'
    );

    if (result.rows.length === 0) {
      return res.status(200).json({
        appName: config.appName,
        message: 'No greetings found in database',
        greeting: null
      });
    }

    const greeting = result.rows[0];

    return res.status(200).json({
      appName: config.appName,
      message: 'Success',
      greeting: {
        id: greeting.id,
        text: greeting.message,
        createdAt: greeting.created_at
      }
    });
  } catch (error) {
    console.error('Hello endpoint error:', error.message);
    return res.status(500).json({
      appName: config.appName,
      message: 'Error fetching greeting',
      error: error.message
    });
  }
});

export default router;

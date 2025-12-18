/**
 * PostgreSQL Connection Pool
 * Handles connection pooling with retry logic and exponential backoff
 */

import pg from 'pg';
import { getConfig } from '../config/env.js';

const config = getConfig();
let pool = null;
let isConnected = false;

/**
 * Create PostgreSQL connection pool
 */
function createPool() {
  return new pg.Pool(config.db);
}

/**
 * Connect to the database with retry logic
 */
export async function connect() {
  const maxAttempts = 10;
  let attempt = 0;
  let lastError = null;

  while (attempt < maxAttempts) {
    try {
      pool = createPool();

      // Test the connection
      const client = await pool.connect();
      await client.query('SELECT NOW()');
      client.release();

      console.log('✅ Connected to PostgreSQL');
      isConnected = true;
      return pool;
    } catch (error) {
      attempt++;
      lastError = error;

      const delay = Math.min(500 * Math.pow(2, attempt - 1), 10000);
      console.log(
        `⏳ Database connection attempt ${attempt}/${maxAttempts} failed. Retrying in ${delay}ms...`
      );

      if (attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  console.error('❌ Failed to connect to PostgreSQL after multiple attempts');
  console.error('Last error:', lastError.message);
  process.exit(1);
}

/**
 * Get the connection pool
 */
export function getPool() {
  if (!pool) {
    throw new Error('Database pool not initialized. Call connect() first.');
  }
  return pool;
}

/**
 * Check if connected to database
 */
export function isDBConnected() {
  return isConnected;
}

/**
 * Close the connection pool
 */
export async function disconnect() {
  if (pool) {
    await pool.end();
    isConnected = false;
    console.log('✅ Disconnected from PostgreSQL');
  }
}

/**
 * Execute a query
 */
export async function query(text, params = []) {
  try {
    const result = await getPool().query(text, params);
    return result;
  } catch (error) {
    console.error('Database query error:', error.message);
    throw error;
  }
}

/**
 * Test database connectivity
 */
export async function testConnection() {
  try {
    const result = await query('SELECT 1');
    return true;
  } catch (error) {
    return false;
  }
}

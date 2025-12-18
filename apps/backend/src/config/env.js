/**
 * Environment Variable Validation
 * Validates all required environment variables on startup.
 * Fails fast with clear error messages if any are missing.
 */

const requiredEnvVars = [
  'NODE_ENV',
  'BACKEND_PORT',
  'APP_NAME',
  'DB_HOST',
  'DB_PORT',
  'DB_NAME',
  'DB_USER',
  'DB_PASSWORD'
];

export function validateEnvironment() {
  const missing = [];

  for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
      missing.push(envVar);
    }
  }

  if (missing.length > 0) {
    console.error('❌ Missing required environment variables:');
    missing.forEach((envVar) => {
      console.error(`  - ${envVar}`);
    });
    console.error('\nPlease set these variables in your .env file or container environment.');
    process.exit(1);
  }

  console.log('✅ All required environment variables are set');
}

/**
 * Get validated environment configuration
 */
export function getConfig() {
  return {
    nodeEnv: process.env.NODE_ENV,
    port: parseInt(process.env.BACKEND_PORT, 10),
    appName: process.env.APP_NAME,
    db: {
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT, 10),
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000
    }
  };
}

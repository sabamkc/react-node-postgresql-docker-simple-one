-- ============================================================
-- Enterprise Hello World - Database Initialization
-- ============================================================
-- This script runs automatically when the PostgreSQL container
-- starts for the first time and the database volume is empty.

-- ============================================================
-- Create the greetings table
-- ============================================================
CREATE TABLE IF NOT EXISTS greetings (
  id SERIAL PRIMARY KEY,
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- Create an index on created_at for efficient querying
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_greetings_created_at ON greetings(created_at DESC);

-- ============================================================
-- Seed initial data
-- ============================================================
INSERT INTO greetings (message, created_at) VALUES
  ('Hello, World! Welcome to Enterprise Hello World.', CURRENT_TIMESTAMP),
  ('This is a production-ready example with hot reload.', CURRENT_TIMESTAMP - INTERVAL '1 minute'),
  ('Built with Node.js, React, PostgreSQL, and Docker.', CURRENT_TIMESTAMP - INTERVAL '2 minutes');

-- ============================================================
-- Verify data insertion
-- ============================================================
SELECT 'Database initialization complete' as status;
SELECT COUNT(*) as greeting_count FROM greetings;

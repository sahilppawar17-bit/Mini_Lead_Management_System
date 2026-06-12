const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

const initializeDatabase = async () => {
  try {
    // Check if tables already exist by querying pg_tables
    const res = await pool.query(`
      SELECT EXISTS (
        SELECT FROM pg_tables 
        WHERE schemaname = 'public' 
        AND tablename = 'users'
      );
    `);
    
    const tableExists = res.rows[0].exists;
    
    if (!tableExists) {
      console.log('Database tables not found. Initializing database schema...');
      const schemaPath = path.join(__dirname, '../sql/schema.sql');
      const schemaSql = fs.readFileSync(schemaPath, 'utf8');
      await pool.query(schemaSql);
      console.log('Database schema created successfully.');

      // Seed default users
      console.log('Seeding default users...');
      const defaultPassword = 'password123';
      const hashedPassword = await bcrypt.hash(defaultPassword, 10);

      // 1. Admin
      await pool.query(
        `INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4)`,
        ['System Admin', 'admin@test.com', hashedPassword, 'Admin']
      );

      // 2. Manager
      await pool.query(
        `INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4)`,
        ['Sales Manager', 'manager@test.com', hashedPassword, 'Manager']
      );

      // 3. Agent 1
      await pool.query(
        `INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4)`,
        ['Agent Alice', 'agent1@test.com', hashedPassword, 'Agent']
      );

      // 4. Agent 2
      await pool.query(
        `INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4)`,
        ['Agent Bob', 'agent2@test.com', hashedPassword, 'Agent']
      );

      // Initialize assignment tracker single row with id = 1
      await pool.query(
        `INSERT INTO assignment_tracker (id, last_assigned_agent_id) VALUES (1, NULL)`
      );

      console.log('Database seeded successfully.');
      console.log('--- Default Accounts Info ---');
      console.log('Admin:   admin@test.com   / password123');
      console.log('Manager: manager@test.com / password123');
      console.log('Agent 1: agent1@test.com  / password123');
      console.log('Agent 2: agent2@test.com  / password123');
      console.log('-----------------------------');
    } else {
      console.log('Database tables already exist. Skipping schema initialization.');
    }
  } catch (err) {
    console.error('Error initializing database:', err);
    throw err;
  }
};

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
  initializeDatabase
};

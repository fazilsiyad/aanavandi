const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: './aanavandi-api/.env' });

async function migrate() {
  const connection = await mysql.createConnection({
    host:     process.env.DB_HOST || 'localhost',
    port:     process.env.DB_PORT || 3306,
    user:     process.env.DB_USER || 'root',
    password: process.env.DB_PASS || 'faizi',
    multipleStatements: true
  });

  try {
    console.log('Dropping and recreating database...');
    await connection.query('DROP DATABASE IF EXISTS aanavandi');
    await connection.query('CREATE DATABASE aanavandi');
    await connection.query('USE aanavandi');

    console.log('Applying schema...');
    const schema = fs.readFileSync(path.join(__dirname, '..', 'aanavandi-db', 'schema_final.sql'), 'utf8');
    await connection.query(schema);

    console.log('Seeding data...');
    const seed = fs.readFileSync(path.join(__dirname, '..', 'aanavandi-db', 'seed.sql'), 'utf8');
    await connection.query(seed);

    console.log('Migration successful!');
  } catch (err) {
    console.error('Migration failed:', err);
  } finally {
    await connection.end();
  }
}

migrate();

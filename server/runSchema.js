const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

const runSchema = async () => {
  let connection;
  try {
    console.log('Connecting to MySQL...');
    // Connect without database selected first so we can CREATE DATABASE
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      port: process.env.DB_PORT || 3306,
      multipleStatements: true // Required to run multiple queries at once
    });

    console.log('Reading schema.sql...');
    const schemaPath = path.join(__dirname, '../database/schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf-8');

    console.log('Executing SQL script...');
    await connection.query(schemaSql);

    console.log('✅ Database schema and sample data imported successfully!');
  } catch (err) {
    console.error('❌ Error executing schema. Make sure MySQL is running.');
    console.error('Error details:', err.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
};

runSchema();

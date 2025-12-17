const { Sequelize } = require('sequelize');
require('dotenv').config();

/**
 * Enhanced Supabase Database Configuration
 * Supports both direct connections and connection pooler
 */

// Check if we have a full connection string or individual parts
const connectionString = process.env.DATABASE_URL;

let sequelize;

if (connectionString) {
  // Use connection string (connection pooler or direct)
  console.log('Using DATABASE_URL connection string');
  sequelize = new Sequelize(connectionString, {
    dialect: 'postgres',
    logging: false,
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    },
    pool: {
      max: 5,
      min: 0,
      acquire: 60000,
      idle: 10000
    }
  });
} else {
  // Use individual environment variables
  console.log('Using individual DB environment variables');
  sequelize = new Sequelize(
    process.env.DB_NAME || 'postgres',
    process.env.DB_USER || 'postgres',
    process.env.DB_PASS,
    {
      host: process.env.DB_HOST,
      port: process.env.DB_PORT || 5432,
      dialect: 'postgres',
      logging: false,
      dialectOptions: {
        ssl: process.env.DB_HOST && process.env.DB_HOST.includes('supabase.co') 
          ? {
              require: true,
              rejectUnauthorized: false
            } 
          : false
      },
      pool: {
        max: 5,
        min: 0,
        acquire: 60000,
        idle: 10000
      }
    }
  );
}

module.exports = sequelize;


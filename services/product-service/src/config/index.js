require('dotenv').config();

const config = {
  port: process.env.PORT || 5002,
  env: process.env.ENVIRONMENT || 'development',
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'mydb',
    user: process.env.DB_USER || 'admin',
    password: process.env.DB_PASSWORD || 'changeme',
  },
};

module.exports = config;

require('dotenv').config();

const config = {
  port: process.env.PORT || 5002,
  env: process.env.ENVIRONMENT || 'development',
  db: {
    host: process.env.PRODUCT_DB_HOST || 'product-db',
    port: Number(process.env.PRODUCT_DB_PORT || 5432),
    database: process.env.PRODUCT_DB_NAME || 'productdb',
    user: process.env.PRODUCT_DB_USER || 'admin',
    password: process.env.PRODUCT_DB_PASSWORD || 'changeme',
  },
};

module.exports = config;

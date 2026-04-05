require("dotenv").config();

const env = {
    PORT: process.env.PORT || 5004,
    NODE_ENV: process.env.NODE_ENV || "development",
    DB_HOST: process.env.PAYMENT_DB_HOST || "payment-db",
    DB_PORT: process.env.PAYMENT_DB_PORT || 5432,
    DB_NAME: process.env.PAYMENT_DB_NAME || "paymentdb",
    DB_USER: process.env.PAYMENT_DB_USER || "admin",
    DB_PASSWORD: process.env.PAYMENT_DB_PASSWORD || "changeme",
};

module.exports = env;

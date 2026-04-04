const dotenv = require("dotenv");

dotenv.config();

const getEnv = (key, fallback = undefined) => process.env[key] ?? fallback;

module.exports = {
    PORT: getEnv("PORT", 5003),
    DB_HOST: getEnv("DB_HOST", "localhost"),
    DB_PORT: getEnv("DB_PORT", 5432),
    DB_NAME: getEnv("DB_NAME", "mydb"),
    DB_USER: getEnv("DB_USER", "admin"),
    DB_PASSWORD: getEnv("DB_PASSWORD", "changeme"),
    PRODUCT_SERVICE_URL: getEnv("PRODUCT_SERVICE_URL", "http://product-service:5002"),
    PAYMENT_SERVICE_URL: getEnv("PAYMENT_SERVICE_URL", "http://payment-service:5005"),
    ORDER_AUTO_CANCEL_MINUTES: Number(getEnv("ORDER_AUTO_CANCEL_MINUTES", 2)),
    ORDER_AUTO_CANCEL_INTERVAL_SECONDS: Number(getEnv("ORDER_AUTO_CANCEL_INTERVAL_SECONDS", 60)),
    JWT_SECRET: getEnv("JWT_SECRET", "your_jwt_secret_key_here"),
    ORDER_INTERNAL_SECRET: getEnv("ORDER_INTERNAL_SECRET", "order_internal_secret_dev")
};

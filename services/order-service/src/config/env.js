const dotenv = require("dotenv");

dotenv.config();

const getEnv = (key, fallback = undefined) => process.env[key] ?? fallback;

module.exports = {
    PORT: getEnv("PORT", 5003),
    DB_HOST: getEnv("ORDER_DB_HOST", "order-db"),
    DB_PORT: getEnv("ORDER_DB_PORT", 5432),
    DB_NAME: getEnv("ORDER_DB_NAME", "orderdb"),
    DB_USER: getEnv("ORDER_DB_USER", "admin"),
    DB_PASSWORD: getEnv("ORDER_DB_PASSWORD", "changeme"),
    USER_SERVICE_URL: getEnv("USER_SERVICE_URL", "http://user-service:5001"),
    PRODUCT_SERVICE_URL: getEnv("PRODUCT_SERVICE_URL", "http://product-service:5002"),
    PAYMENT_SERVICE_URL: getEnv("PAYMENT_SERVICE_URL", "http://payment-service:5004"),
    ORDER_AUTO_CANCEL_MINUTES: Number(getEnv("ORDER_AUTO_CANCEL_MINUTES", 2)),
    ORDER_AUTO_CANCEL_INTERVAL_SECONDS: Number(getEnv("ORDER_AUTO_CANCEL_INTERVAL_SECONDS", 60)),
    ORDER_INTERNAL_SECRET: getEnv("ORDER_INTERNAL_SECRET", "order_internal_secret_dev")
};

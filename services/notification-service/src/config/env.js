const dotenv = require("dotenv");

dotenv.config();

const getEnv = (key, fallback = undefined) => process.env[key] ?? fallback;

module.exports = {
    PORT: getEnv("PORT", 5005),
    DB_HOST: getEnv("NOTIFICATION_DB_HOST", "notification-db"),
    DB_PORT: getEnv("NOTIFICATION_DB_PORT", 5432),
    DB_NAME: getEnv("NOTIFICATION_DB_NAME", "notificationdb"),
    DB_USER: getEnv("NOTIFICATION_DB_USER", "admin"),
    DB_PASSWORD: getEnv("NOTIFICATION_DB_PASSWORD", "changeme"),
    ORDER_SERVICE_URL: getEnv("ORDER_SERVICE_URL", "http://order-service:5003"),
    PAYMENT_SERVICE_URL: getEnv("PAYMENT_SERVICE_URL", "http://payment-service:5004"),
    USER_SERVICE_URL: getEnv("USER_SERVICE_URL", "http://user-service:5001"),
    EMAIL_USER: getEnv("EMAIL_USER"),
    EMAIL_PASSWORD: getEnv("EMAIL_PASSWORD"),
    INTERNAL_EVENT_SECRET: getEnv("INTERNAL_EVENT_SECRET", "order_internal_secret_dev"),
};

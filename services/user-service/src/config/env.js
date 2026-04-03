const dotenv = require("dotenv");

dotenv.config();

const getEnv = (key, fallback = undefined) => process.env[key] ?? fallback;

const env = {
    nodeEnv: getEnv("NODE_ENV", "development"),
    port: Number(getEnv("PORT", "5001")),
    dbHost: getEnv("DB_HOST", "localhost"),
    dbPort: Number(getEnv("DB_PORT", "5432")),
    dbName: getEnv("DB_NAME", "mydb"),
    dbUser: getEnv("DB_USER", "admin"),
    dbPassword: getEnv("DB_PASSWORD", "changeme")
};

module.exports = env;

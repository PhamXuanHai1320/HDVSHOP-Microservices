const dotenv = require("dotenv");

dotenv.config();

const getEnv = (key, fallback = undefined) => process.env[key] ?? fallback;

const env = {
    nodeEnv: getEnv("NODE_ENV", "development"),
    port: Number(getEnv("PORT", "5001")),
    dbHost: getEnv("USER_DB_HOST", "user-db"),
    dbPort: Number(getEnv("USER_DB_PORT", "5432")),
    dbName: getEnv("USER_DB_NAME", "userdb"),
    dbUser: getEnv("USER_DB_USER", "admin"),
    dbPassword: getEnv("USER_DB_PASSWORD", "changeme")
};

module.exports = env;

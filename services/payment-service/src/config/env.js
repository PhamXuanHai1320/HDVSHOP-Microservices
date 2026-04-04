require("dotenv").config();

const env = {
    PORT: process.env.PORT || 5004,
    NODE_ENV: process.env.NODE_ENV || "development",
    DB_HOST: process.env.DB_HOST || "localhost",
    DB_PORT: process.env.DB_PORT || 5432,
    DB_NAME: process.env.DB_NAME || "mydb",
    DB_USER: process.env.DB_USER || "admin",
    DB_PASSWORD: process.env.DB_PASSWORD || "changeme",
};

module.exports = env;

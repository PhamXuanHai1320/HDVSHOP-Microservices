const { Pool } = require("pg");
const env = require("./env");

const pool = new Pool({
    application_name: "user-service",
    user: env.dbUser,
    password: env.dbPassword,
    host: env.dbHost,
    port: env.dbPort,
    database: env.dbName,
    connectionTimeoutMillis: 10000,
    idleTimeoutMillis: 30000,
    max: 20,
    maxUses: 7200
});

pool.on("error", (err) => {
    console.error("Database pool error:", err.message);
});

pool.on("connect", () => {
    console.log("Database connection pool created");
});

const query = (text, params) => pool.query(text, params);
const close = () => pool.end();
const connect = () => pool.connect();

module.exports = {
    pool,
    query,
    connect,
    close
};

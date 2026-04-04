const { Pool } = require("pg");
const { DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD } = require("./env");

const pool = new Pool({
    host: DB_HOST,
    port: DB_PORT,
    database: DB_NAME,
    user: DB_USER,
    password: DB_PASSWORD
});

pool.on("error", (err) => {
    console.error("Unexpected error on idle client", err);
    process.exit(-1);
});

module.exports = pool;

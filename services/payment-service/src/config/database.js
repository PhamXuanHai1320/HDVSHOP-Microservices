const { Pool } = require("pg");
const constants = require("./constants");

const pool = new Pool({
    host: constants.DB_HOST,
    port: constants.DB_PORT,
    database: constants.DB_NAME,
    user: constants.DB_USER,
    password: constants.DB_PASSWORD,
});

pool.on("error", (err) => {
    console.error("Unexpected error in database pool:", err);
});

module.exports = pool;

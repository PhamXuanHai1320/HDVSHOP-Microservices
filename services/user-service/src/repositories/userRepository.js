const HttpError = require("../utils/httpError");

const createUserRepository = (db) => {
    const ensureTable = async () => {
        await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'user',
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);
    };

    const toUser = (row) => ({
        id: row.id,
        name: row.name,
        email: row.email,
        password: row.password,
        role: row.role,
        createdAt: row.created_at
    });

    const list = async () => {
        const result = await db.query(
            "SELECT id, name, email, password, role, created_at FROM users ORDER BY id ASC"
        );
        return result.rows.map(toUser);
    };

    const getById = async (id) => {
        const result = await db.query(
            "SELECT id, name, email, password, role, created_at FROM users WHERE id = $1",
            [id]
        );

        if (result.rows.length === 0) {
            throw new HttpError(404, "User not found");
        }

        return toUser(result.rows[0]);
    };

    const create = async (input) => {
        const result = await db.query(
            `
      INSERT INTO users (name, email, password, role)
      VALUES ($1, $2, $3, $4)
      RETURNING id, name, email, password, role, created_at
      `,
            [input.name, input.email, input.password, input.role || "user"]
        );

        return toUser(result.rows[0]);
    };

    const update = async (id, input) => {
        const current = await getById(id);
        const next = {
            name: input.name ?? current.name,
            email: input.email ?? current.email,
            password: input.password ?? current.password,
            role: input.role ?? current.role
        };

        const result = await db.query(
            `
      UPDATE users
      SET name = $1,
          email = $2,
          password = $3,
          role = $4
      WHERE id = $5
      RETURNING id, name, email, password, role, created_at
      `,
            [next.name, next.email, next.password, next.role, id]
        );

        return toUser(result.rows[0]);
    };

    const remove = async (id) => {
        const result = await db.query("DELETE FROM users WHERE id = $1 RETURNING id", [id]);

        if (result.rows.length === 0) {
            throw new HttpError(404, "User not found");
        }
    };

    return {
        ensureTable,
        list,
        getById,
        create,
        update,
        remove
    };
};

module.exports = createUserRepository;

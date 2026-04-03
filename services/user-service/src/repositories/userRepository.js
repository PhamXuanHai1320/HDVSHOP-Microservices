const HttpError = require("../utils/httpError");

const createUserRepository = (db) => {
    const ensureTable = async () => {
        await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        age INTEGER NOT NULL CHECK (age >= 0),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
    };

    const toUser = (row) => ({
        id: row.id,
        name: row.name,
        email: row.email,
        age: row.age,
        createdAt: row.created_at,
        updatedAt: row.updated_at
    });

    const list = async () => {
        const result = await db.query(
            "SELECT id, name, email, age, created_at, updated_at FROM users ORDER BY id ASC"
        );
        return result.rows.map(toUser);
    };

    const getById = async (id) => {
        const result = await db.query(
            "SELECT id, name, email, age, created_at, updated_at FROM users WHERE id = $1",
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
      INSERT INTO users (name, email, age)
      VALUES ($1, $2, $3)
      RETURNING id, name, email, age, created_at, updated_at
      `,
            [input.name, input.email, input.age]
        );

        return toUser(result.rows[0]);
    };

    const update = async (id, input) => {
        const current = await getById(id);
        const next = {
            name: input.name ?? current.name,
            email: input.email ?? current.email,
            age: input.age ?? current.age
        };

        const result = await db.query(
            `
      UPDATE users
      SET name = $1,
          email = $2,
          age = $3,
          updated_at = NOW()
      WHERE id = $4
      RETURNING id, name, email, age, created_at, updated_at
      `,
            [next.name, next.email, next.age, id]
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

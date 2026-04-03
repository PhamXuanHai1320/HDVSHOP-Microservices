const createUserRepository = require("../repositories/userRepository");

const createUserService = (db) => {
    const repository = createUserRepository(db);

    return {
        init: repository.ensureTable,
        listUsers: repository.list,
        getUserById: repository.getById,
        createUser: repository.create,
        updateUser: repository.update,
        deleteUser: repository.remove
    };
};

module.exports = createUserService;

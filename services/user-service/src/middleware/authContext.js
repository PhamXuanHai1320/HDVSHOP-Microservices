const authContext = (req, res, next) => {
    const userId = req.header("x-user-id");
    const role = req.header("x-user-role") || null;
    const email = req.header("x-user-email") || null;

    if (userId) {
        req.user = {
            id: Number(userId),
            role,
            email
        };
    }

    next();
};

module.exports = authContext;

// Extract user context from gateway headers
const extractUser = (req, res, next) => {
    const userId = req.headers["x-user-id"];
    const userRole = req.headers["x-user-role"];
    const userEmail = req.headers["x-user-email"];

    if (!userId) {
        return res.status(401).json({
            success: false,
            error: "User context not found. Please authenticate via gateway.",
        });
    }

    req.user = {
        id: Number(userId),
        role: userRole || "user",
        email: userEmail,
    };

    return next();
};

module.exports = {
    extractUser,
};

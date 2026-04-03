const jwt = require("jsonwebtoken");

const protect = (req, res, next) => {
    const authHeader = req.header("authorization") || "";
    const [scheme, token] = authHeader.split(" ");

    if (scheme !== "Bearer" || !token) {
        return res.status(401).json({ success: false, error: "Vui long dang nhap de thuc hien" });
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET || "");
        req.user = payload;

        // Preserve user context for downstream services.
        req.headers["x-user-id"] = String(payload.id);
        req.headers["x-user-role"] = payload.role;
        req.headers["x-user-email"] = payload.email;

        return next();
    } catch (err) {
        return res.status(401).json({ success: false, error: "Phien dang nhap het han" });
    }
};

const authorize = (...roles) => (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
        return res.status(403).json({ success: false, error: "Ban khong co quyen truy cap" });
    }
    return next();
};

module.exports = {
    protect,
    authorize
};

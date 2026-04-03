const protect = (req, res, next) => {
    if (!req.user || !req.user.id) {
        return res.status(401).json({
            success: false,
            error: "Ban khong co quyen truy cap, vui long dang nhap qua Gateway"
        });
    }
    return next();
};

const authorize = (...roles) => (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
        return res.status(403).json({
            success: false,
            error: `Quyen han '${req.user?.role || "N/A"}' khong the thuc hien hanh dong nay.`
        });
    }
    return next();
};

module.exports = {
    protect,
    authorize
};

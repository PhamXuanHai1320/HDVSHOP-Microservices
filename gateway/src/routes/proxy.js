const { createProxyMiddleware, fixRequestBody } = require("http-proxy-middleware");
const express = require("express");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

const buildProxy = (target, prefix = "") =>
    createProxyMiddleware({
        target,
        changeOrigin: true,
        pathRewrite: (path) => `${prefix}${path}`,
        onProxyReq: (proxyReq, req) => {
            fixRequestBody(proxyReq, req);

            if (req.user?.id) {
                proxyReq.setHeader("x-user-id", String(req.user.id));
            }
            if (req.user?.role) {
                proxyReq.setHeader("x-user-role", String(req.user.role));
            }
            if (req.user?.email) {
                proxyReq.setHeader("x-user-email", String(req.user.email));
            }
        },
        onError: (err, req, res) => {
            if (err.code === "ECONNREFUSED") {
                return res.status(502).json({
                    success: false,
                    error: "Upstream service unavailable",
                    code: "ECONNREFUSED"
                });
            }

            return res.status(500).json({
                success: false,
                error: "Proxy error"
            });
        }
    });

const userServiceUrl = process.env.USER_SERVICE_URL || "http://user-service:5001";
const orderServiceUrl = process.env.ORDER_SERVICE_URL || "http://order-service:5003";
const productServiceUrl = process.env.PRODUCT_SERVICE_URL || "http://product-service:5002";
const paymentServiceUrl = process.env.PAYMENT_SERVICE_URL || "http://payment-service:5004";

const publicRoutes = new Set(["/login", "/register"]);

router.use("/api/users", (req, res, next) => {
    const path = req.path || "/";

    if (publicRoutes.has(path)) {
        return next();
    }

    if (path === "/all") {
        return protect(req, res, (err) => {
            if (err) {
                return next(err);
            }
            return authorize("admin")(req, res, next);
        });
    }

    if (path === "/me" || path === "/addresses" || path.startsWith("/addresses/")) {
        return protect(req, res, next);
    }

    return next();
}, buildProxy(userServiceUrl, "/api/users"));
router.use("/api/products", createProxyMiddleware({
    target: productServiceUrl,
    changeOrigin: true,
    pathRewrite: (path) => `/products${path === '/' ? '' : path}`,
    onProxyReq: (proxyReq, req) => {
        fixRequestBody(proxyReq, req);
    },
    onError: (err, req, res) => {
        if (err.code === "ECONNREFUSED") {
            return res.status(502).json({ success: false, error: "Upstream service unavailable" });
        }
        return res.status(500).json({ success: false, error: "Proxy error" });
    }
}));

router.use("/api/inventory", createProxyMiddleware({
    target: productServiceUrl,
    changeOrigin: true,
    pathRewrite: (path) => `/inventory${path === '/' ? '' : path}`,
    onProxyReq: (proxyReq, req) => {
        fixRequestBody(proxyReq, req);
    },
    onError: (err, req, res) => {
        if (err.code === "ECONNREFUSED") {
            return res.status(502).json({ success: false, error: "Upstream service unavailable" });
        }
        return res.status(500).json({ success: false, error: "Proxy error" });
    }
}));

// Order Service Routes - require authentication
router.use("/api/orders", (req, res, next) => {
    return protect(req, res, next);
}, buildProxy(orderServiceUrl, "/api/orders"));

router.use("/api/carts", (req, res, next) => {
    return protect(req, res, next);
}, buildProxy(orderServiceUrl, "/api/carts"));

// Payment Service Routes - require authentication except VNPay callback endpoints
router.use("/api/payments", (req, res, next) => {
    const path = req.path || "/";

    if (path === "/vnpay-return" || path === "/vnpay-ipn") {
        return next();
    }

    return protect(req, res, next);
}, buildProxy(paymentServiceUrl, "/api/payments"));

module.exports = router;

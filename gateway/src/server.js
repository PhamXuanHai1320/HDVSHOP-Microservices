const dotenv = require("dotenv");
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

const proxyRoutes = require("./routes/proxy");

dotenv.config();

const app = express();
const port = Number(process.env.GATEWAY_PORT || 8080);

const corsOptions = {
    origin: true,
    credentials: true,
    methods: ["GET", "HEAD", "PUT", "PATCH", "POST", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "x-internal-secret", "x-user-id", "x-user-role", "x-user-email"],
    optionsSuccessStatus: 204,
};

if (process.env.NODE_ENV !== "production") {
    app.use(morgan("dev"));
}

// Always run CORS before any middleware that may terminate requests (e.g. rate limit).
app.use(cors(corsOptions));
app.options("*", cors(corsOptions));

app.use(
    rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 200,
        standardHeaders: true,
        legacyHeaders: false,
        skip: (req) => req.method === "OPTIONS",
        message: {
            success: false,
            error: "Qua nhieu yeu cau, vui long thu lai sau."
        }
    })
);

app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok" });
});

app.use(proxyRoutes);

app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: "Route khong ton tai"
    });
});

app.use((err, req, res, next) => {
    console.error(err);

    if (err.code === "ECONNREFUSED") {
        return res.status(502).json({
            success: false,
            error: "Upstream service unavailable",
            code: "ECONNREFUSED"
        });
    }

    return res.status(500).json({
        success: false,
        error: "Internal server error"
    });
});

app.listen(port, () => {
    console.log(`gateway listening on port ${port}`);
});

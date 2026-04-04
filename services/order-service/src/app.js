const express = require("express");
const cors = require("cors");

const { errorMiddleware } = require("./middleware/errorHandler");
const orderRoutes = require("./routes/orderRoutes");
const cartRoutes = require("./routes/cartRoutes");
const internalRoutes = require("./routes/internalRoutes");
const healthRoutes = require("./routes/healthRoutes");
const { startOrderAutoCancelJob } = require("./utils/orderAutoCancel");

const createApp = () => {
    const app = express();

    app.use(cors());
    app.use(express.json());

    // Routes
    app.use(healthRoutes);
    app.use("/api/orders", orderRoutes);
    app.use("/api/carts", cartRoutes);
    app.use("/api/internal", internalRoutes);

    // Start auto-cancel job
    startOrderAutoCancelJob();

    // Error handling
    app.use(errorMiddleware);

    return app;
};

module.exports = createApp;

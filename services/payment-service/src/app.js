const express = require("express");
const cors = require("cors");
const { errorMiddleware } = require("./middleware/errorHandler");
const healthRoutes = require("./routes/healthRoutes");
const webhookRoutes = require("./routes/webhookRoutes");
const paymentRoutes = require("./routes/paymentRoutes");

const createApp = () => {
    const app = express();

    app.use(cors());
    app.use(express.json());

    // Routes
    app.use(healthRoutes);
    app.use("/api", webhookRoutes);
    app.use("/api", paymentRoutes);

    // Error handling
    app.use(errorMiddleware);

    return app;
};

module.exports = createApp;

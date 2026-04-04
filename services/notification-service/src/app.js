const express = require("express");
const cors = require("cors");

const { errorMiddleware } = require("./middleware/errorHandler");
const notificationRoutes = require("./routes/notificationRoutes");
const healthRoutes = require("./routes/healthRoutes");

const createApp = () => {
    const app = express();

    app.use(cors());
    app.use(express.json());

    // Routes
    app.use(healthRoutes);
    app.use("/api/notifications", notificationRoutes);

    // Error handling
    app.use(errorMiddleware);

    return app;
};

module.exports = createApp;

const express = require("express");
const cors = require("cors");

const authContext = require("./middleware/authContext");
const errorHandler = require("./middleware/errorHandler");
const userRoutes = require("./routes/userRoutes");
const healthRoutes = require("./routes/healthRoutes");

const createApp = () => {
    const app = express();

    app.use(cors());
    app.use(express.json());
    app.use(authContext);

    app.use(healthRoutes);
    app.use("/api/users", userRoutes);

    app.use(errorHandler);
    return app;
};

module.exports = createApp;

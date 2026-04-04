const createApp = require("./app");
const { PORT } = require("./config/env");

const app = createApp();

app.listen(PORT, () => {
    console.log(`order-service listening on port ${PORT}`);
});

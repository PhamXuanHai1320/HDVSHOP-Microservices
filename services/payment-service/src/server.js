const createApp = require("./app");
const { PORT } = require("./config/constants");

const app = createApp();

app.listen(PORT, () => {
    console.log(`payment-service listening on port ${PORT}`);
});

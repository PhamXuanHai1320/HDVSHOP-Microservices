const request = require("supertest");
const createApp = require("../src/app");

describe("order-service API", () => {
    let app;

    beforeEach(() => {
        app = createApp();
    });

    test("GET /health returns service status", async () => {
        const res = await request(app).get("/health");

        expect(res.statusCode).toBe(200);
        expect(res.body).toEqual({ status: "ok" });
    });

    test("GET /api/orders requires gateway user context", async () => {
        const res = await request(app).get("/api/orders");

        expect(res.statusCode).toBe(401);
        expect(res.body.success).toBe(false);
    });

    test("POST /api/orders/checkout requires gateway user context", async () => {
        const res = await request(app)
            .post("/api/orders/checkout")
            .send({ user_id: 1, shipping_address_id: 1 });

        expect(res.statusCode).toBe(401);
        expect(res.body.success).toBe(false);
    });

    test("GET /api/carts/:userId requires gateway user context", async () => {
        const res = await request(app).get("/api/carts/1");

        expect(res.statusCode).toBe(401);
        expect(res.body.success).toBe(false);
    });

    test("POST /api/orders/:id/cancel requires gateway user context", async () => {
        const res = await request(app).post("/api/orders/1/cancel").send({});

        expect(res.statusCode).toBe(401);
        expect(res.body.success).toBe(false);
    });

    test("Unknown route returns 404", async () => {
        const res = await request(app).get("/api/unknown");
        expect(res.statusCode).toBe(404);
    });
});

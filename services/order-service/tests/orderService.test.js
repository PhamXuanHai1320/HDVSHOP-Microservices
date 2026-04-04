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

    test("POST /api/orders validates input correctly", async () => {
        const res = await request(app)
            .post("/api/orders")
            .send({
                user_id: -1, // Invalid: negative
                total_amount: 100,
                items: []
            });

        expect(res.statusCode).toBe(400);
        expect(res.body.success).toBe(false);
        expect(res.body.message).toBe("Validation error");
    });

    test("POST /api/orders rejects empty items", async () => {
        const res = await request(app)
            .post("/api/orders")
            .send({
                user_id: 1,
                total_amount: 100,
                items: []
            });

        expect(res.statusCode).toBe(400);
        expect(res.body.success).toBe(false);
    });

    test("POST /api/orders requires total_amount to be positive", async () => {
        const res = await request(app)
            .post("/api/orders")
            .send({
                user_id: 1,
                total_amount: 0,
                items: [{ product_id: 1, quantity: 1, price: 100 }]
            });

        expect(res.statusCode).toBe(400);
        expect(res.body.success).toBe(false);
    });

    test("PATCH /api/orders/:id validates status enum", async () => {
        const res = await request(app)
            .patch("/api/orders/999")
            .send({ status: "invalid-status" });

        expect(res.statusCode).toBe(400);
        expect(res.body.success).toBe(false);
    });

    test("GET /api/orders returns list with count", async () => {
        const res = await request(app).get("/api/orders");

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(Array.isArray(res.body.data)).toBe(true);
        expect(typeof res.body.count).toBe("number");
    });

    test("GET /api/orders/:id returns 404 for non-existent order", async () => {
        const res = await request(app).get("/api/orders/999999");

        expect(res.statusCode).toBe(404);
        expect(res.body.success).toBe(false);
        expect(res.body.message).toBe("Order not found");
    });

    test("Unknown route returns 404", async () => {
        const res = await request(app).get("/api/unknown");
        expect(res.statusCode).toBe(404);
    });
});

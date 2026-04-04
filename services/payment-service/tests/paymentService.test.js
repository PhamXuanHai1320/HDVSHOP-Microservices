const request = require("supertest");
const createApp = require("../src/app");

describe("Payment Service", () => {
    let app;

    beforeAll(() => {
        app = createApp();
    });

    it("GET /health should return service health status", async () => {
        const response = await request(app).get("/health");
        expect(response.status).toBe(200);
        expect(response.body).toEqual({ status: "ok" });
    });

    it("GET /api/payments should reject when gateway user headers are missing", async () => {
        const response = await request(app).get("/api/payments");
        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
    });

    it("GET /api/payments/:id should reject when gateway user headers are missing", async () => {
        const response = await request(app).get("/api/payments/1");
        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
    });
});


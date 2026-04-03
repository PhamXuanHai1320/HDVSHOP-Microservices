const request = require("supertest");
const createApp = require("../src/app");

describe("user-service API", () => {
    let app;

    beforeEach(() => {
        app = createApp();
    });

    test("GET /health returns service status", async () => {
        const res = await request(app).get("/health");

        expect(res.statusCode).toBe(200);
        expect(res.body).toEqual({ status: "ok" });
    });

    test("GET /api/users/me requires gateway auth headers", async () => {
        const res = await request(app).get("/api/users/me");
        expect(res.statusCode).toBe(401);
        expect(res.body.success).toBe(false);
    });

    test("Unknown route returns 404", async () => {
        const res = await request(app).get("/api/unknown");
        expect(res.statusCode).toBe(404);
    });
});

const request = require("supertest");
const createApp = require("../src/app");

describe("Notification Service - Email Logs", () => {
    let app;

    beforeAll(() => {
        app = createApp();
    });

    it("GET /health should return service health status", async () => {
        const response = await request(app).get("/health");
        expect(response.status).toBe(200);
        expect(response.body).toEqual({ status: "ok" });
    });

    it("POST /api/notifications should create a new email log", async () => {
        const payload = {
            toEmail: "user@example.com",
            subject: "Order Confirmation",
            content: "Your order #123 has been confirmed",
        };
        const response = await request(app)
            .post("/api/notifications")
            .send(payload);
        
        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.data).toHaveProperty("id");
        expect(response.body.data.to_email).toBe("user@example.com");
        expect(response.body.data.status).toBe("PENDING");
    });

    it("POST /api/notifications should reject invalid email", async () => {
        const payload = {
            toEmail: "invalid-email",
            subject: "Test",
            content: "Test content",
        };
        const response = await request(app)
            .post("/api/notifications")
            .send(payload);
        
        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    });

    it("POST /api/notifications should reject missing required fields", async () => {
        const payload = {
            toEmail: "user@example.com",
            subject: "",
            content: "Test",
        };
        const response = await request(app)
            .post("/api/notifications")
            .send(payload);
        
        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    });

    it("GET /api/notifications should return email logs", async () => {
        const response = await request(app)
            .get("/api/notifications");
        
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(Array.isArray(response.body.data)).toBe(true);
    });

    it("GET /api/notifications/count/pending should return pending count", async () => {
        const response = await request(app)
            .get("/api/notifications/count/pending");
        
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data).toHaveProperty("pendingCount");
        expect(typeof response.body.data.pendingCount).toBe("number");
    });

    it("GET /api/notifications/:id should return email log by id", async () => {
        // First create an email log
        const createPayload = {
            toEmail: "test@example.com",
            subject: "Test Subject",
            content: "Test content",
        };
        const createResponse = await request(app)
            .post("/api/notifications")
            .send(createPayload);
        
        const emailLogId = createResponse.body.data.id;

        // Then fetch it
        const getResponse = await request(app)
            .get(`/api/notifications/${emailLogId}`);
        
        expect(getResponse.status).toBe(200);
        expect(getResponse.body.success).toBe(true);
        expect(getResponse.body.data.id).toBe(emailLogId);
    });

    it("PATCH /api/notifications/:id should update email log status", async () => {
        // First create an email log
        const createPayload = {
            toEmail: "update@example.com",
            subject: "Update Test",
            content: "Update content",
        };
        const createResponse = await request(app)
            .post("/api/notifications")
            .send(createPayload);
        
        const emailLogId = createResponse.body.data.id;

        // Then update it
        const updateResponse = await request(app)
            .patch(`/api/notifications/${emailLogId}`)
            .send({ status: "SENT" });
        
        expect(updateResponse.status).toBe(200);
        expect(updateResponse.body.success).toBe(true);
        expect(updateResponse.body.data.status).toBe("SENT");
    });

    it("DELETE /api/notifications/:id should delete email log", async () => {
        // First create an email log
        const createPayload = {
            toEmail: "delete@example.com",
            subject: "Delete Test",
            content: "Delete content",
        };
        const createResponse = await request(app)
            .post("/api/notifications")
            .send(createPayload);
        
        const emailLogId = createResponse.body.data.id;

        // Then delete it
        const deleteResponse = await request(app)
            .delete(`/api/notifications/${emailLogId}`);
        
        expect(deleteResponse.status).toBe(204);
    });
});

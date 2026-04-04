const express = require("express");
const notificationController = require("../controllers/notificationController");

const router = express.Router();

// Email log endpoints
router.post("/", notificationController.createEmailLog);
router.get("/emails", notificationController.getEmailLogs);
router.get("/", notificationController.getEmailLogsPaginated);
router.get("/count/pending", notificationController.getPendingCount);
router.post("/actions/mark-all-sent", notificationController.markAllAsSent);
router.get("/email/:email", notificationController.getEmailLogsByEmail);
router.post("/events/payment-success", notificationController.handlePaymentSuccessEvent);
router.get("/:id", notificationController.getEmailLogById);
router.patch("/:id", notificationController.updateEmailLogStatus);
router.delete("/:id", notificationController.deleteEmailLog);

module.exports = router;

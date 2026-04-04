const express = require("express");
const { checkout, getOrders, getOrderById, cancelOrder } = require("../controllers/orderController");
const { extractUser } = require("../middleware/auth");

const router = express.Router();

router.post("/checkout", extractUser, checkout);
router.get("/", extractUser, getOrders);
router.post("/:id/cancel", extractUser, cancelOrder);
router.get("/:id", extractUser, getOrderById);

module.exports = router;

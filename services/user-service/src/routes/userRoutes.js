const express = require("express");
const userController = require("../controllers/userController");
const addressController = require("../controllers/addressController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

// Public routes
router.post("/login", userController.loginUser);
router.post("/register", userController.registerUser);

// Private user routes
router.get("/me", protect, userController.getMe);

// Admin route
router.get("/all", protect, authorize("admin"), userController.getUsers);

// Address routes (private)
router.post("/addresses", protect, addressController.addAddress);
router.get("/addresses", protect, addressController.getMyAddresses);
router.get("/addresses/:id", protect, addressController.getMyAddressById);

module.exports = router;

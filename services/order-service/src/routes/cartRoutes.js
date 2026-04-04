const express = require("express");
const {
    getCartByUser,
    addCartItem,
    updateCartItem,
    increaseCartItemQuantity,
    decreaseCartItemQuantity,
    removeCartItem,
    clearCart,
} = require("../controllers/cartController");
const { extractUser } = require("../middleware/auth");

const router = express.Router();

router.get("/:userId", extractUser, getCartByUser);
router.post("/items", extractUser, addCartItem);
router.patch("/:itemId", extractUser, updateCartItem);
router.patch("/:itemId/increase", extractUser, increaseCartItemQuantity);
router.patch("/:itemId/decrease", extractUser, decreaseCartItemQuantity);
router.delete("/:itemId", extractUser, removeCartItem);
router.delete("/:userId/clear", extractUser, clearCart);

module.exports = router;

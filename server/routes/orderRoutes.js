const express = require("express");
const { protect } = require("../middlewares/authmiddleware");
const { admin } = require("../middlewares/adminMiddleware");
const {
  placeOrder,
  updateOrderStatus,
  getAllOrders,
  getOrderById,
  getMyOrders,
} = require("../controllers/orderController");

const router = express.Router();

router.route("/").post(protect, placeOrder).get(protect, admin, getAllOrders);
router.route("/my-orders").get(protect, getMyOrders);
router.route("/:id").get(protect, getOrderById);
router.route("/:id/status").put(protect, admin, updateOrderStatus);

module.exports = router;

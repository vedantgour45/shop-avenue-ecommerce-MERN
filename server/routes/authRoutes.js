const express = require("express");
const {
  registerUser,
  loginUser,
  logoutUser,
  getUsers,
  verifyOtp,
} = require("../controllers/authController");
const { protect } = require("../middlewares/authmiddleware");
const { admin } = require("../middlewares/adminMiddleware");
const rateLimit = require("express-rate-limit");

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 requests per window
  message: { success: false, message: "Too many requests from this IP, please try again after 15 minutes" },
});

const router = express.Router();

router.post("/register", authLimiter, registerUser);
router.post("/login", authLimiter, loginUser);
router.post("/logout", logoutUser);
router.get("/users", protect, admin, getUsers);
router.post("/verify", authLimiter, verifyOtp);

module.exports = router;

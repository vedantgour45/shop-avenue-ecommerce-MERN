const express = require("express");
const { protect } = require("../middlewares/authmiddleware");
const { admin } = require("../middlewares/adminMiddleware");
const { getAnalytics } = require("../controllers/analyticsController");

const router = express.Router();

router.get("/", protect, admin, getAnalytics);

module.exports = router;

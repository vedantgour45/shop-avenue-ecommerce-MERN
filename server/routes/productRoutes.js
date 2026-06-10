const express = require("express");
const {
  getProducts,
  createProduct,
  updateProduct,
  getProductById,
  deleteProduct,
} = require("../controllers/productController");
const { protect } = require("../middlewares/authmiddleware");
const { admin } = require("../middlewares/adminMiddleware");
const {
  getProductReviews,
  createReview,
  deleteReview,
} = require("../controllers/reviewController");
const multer = require("multer");

const upload = multer({ dest: "uploads/" });

const router = express.Router();

router
  .route("/")
  .get(getProducts)
  .post(protect, admin, upload.single("image"), createProduct);

// Product reviews (distinct path from "/:id", so order is not an issue)
router
  .route("/:id/reviews")
  .get(getProductReviews)
  .post(protect, createReview)
  .delete(protect, deleteReview);

router
  .route("/:id")
  .get(getProductById)
  .put(protect, admin, upload.single("image"), updateProduct)
  .delete(protect, admin, deleteProduct);

module.exports = router;

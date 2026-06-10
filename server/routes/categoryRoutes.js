const express = require("express");
const {
  getCategories,
  createCategory,
  updateCategory,
  getCategoryById,
  deleteCategory,
} = require("../controllers/categoryController");
const { protect } = require("../middlewares/authmiddleware");
const { admin } = require("../middlewares/adminMiddleware");
const multer = require("multer");

const upload = multer({ dest: "uploads/" });

const router = express.Router();

router
  .route("/")
  .get(getCategories)
  .post(protect, admin, upload.single("coverImage"), createCategory);
router
  .route("/:id")
  .get(getCategoryById)
  .put(protect, admin, upload.single("coverImage"), updateCategory)
  .delete(protect, admin, deleteCategory);

module.exports = router;

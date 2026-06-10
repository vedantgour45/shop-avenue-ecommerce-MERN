const mongoose = require("mongoose");
const Review = require("../models/Review");
const Product = require("../models/Product");
const Order = require("../models/Order");

// Recompute and persist a product's average rating + review count.
const syncProductRating = async (productId) => {
  const stats = await Review.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(productId) } },
    {
      $group: {
        _id: "$product",
        avg: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  const rating = stats.length ? Math.round(stats[0].avg * 10) / 10 : 0;
  const numReviews = stats.length ? stats[0].count : 0;

  await Product.findByIdAndUpdate(productId, { rating, numReviews });
  return { rating, numReviews };
};

// GET /api/products/:id/reviews — public list of reviews for a product
const getProductReviews = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid product id" });
    }

    const reviews = await Review.find({ product: id })
      .sort({ createdAt: -1 })
      .select("name rating comment user createdAt");

    res.status(200).json({ success: true, data: reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// POST /api/products/:id/reviews — create or update the caller's review
// Requires that the user has purchased the product at least once.
const createReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid product id" });
    }

    const numericRating = Number(rating);
    if (!numericRating || numericRating < 1 || numericRating > 5) {
      return res
        .status(400)
        .json({ success: false, message: "Rating must be between 1 and 5" });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    // Must have purchased this product (any non-cancelled order containing it).
    const hasPurchased = await Order.exists({
      user: req.user._id,
      "items.productId": id,
      status: { $ne: "cancelled" },
    });
    if (!hasPurchased) {
      return res.status(403).json({
        success: false,
        message: "You can only review products you have purchased",
      });
    }

    const review = await Review.findOneAndUpdate(
      { user: req.user._id, product: id },
      { rating: numericRating, comment: comment || "", name: req.user.name },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );

    const aggregates = await syncProductRating(id);

    res.status(201).json({ success: true, data: review, ...aggregates });
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ success: false, message: "You have already reviewed this product" });
    }
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// DELETE /api/products/:id/reviews — remove the caller's own review
const deleteReview = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Review.findOneAndDelete({
      user: req.user._id,
      product: id,
    });
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Review not found" });
    }
    await syncProductRating(id);
    res.status(200).json({ success: true, message: "Review removed" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

module.exports = { getProductReviews, createReview, deleteReview };

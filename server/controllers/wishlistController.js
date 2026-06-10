const mongoose = require("mongoose");
const User = require("../models/User");
const Product = require("../models/Product");

// GET /api/wishlist — current user's wishlist (populated products)
const getWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: "wishlist",
      populate: { path: "category", select: "name" },
    });
    res.status(200).json({ success: true, data: user?.wishlist || [] });
  } catch (error) {
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// POST /api/wishlist/:productId — add a product to the wishlist
const addToWishlist = async (req, res) => {
  try {
    const { productId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ success: false, message: "Invalid product id" });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { wishlist: productId },
    });

    res.status(200).json({ success: true, message: "Added to wishlist" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// DELETE /api/wishlist/:productId — remove a product from the wishlist
const removeFromWishlist = async (req, res) => {
  try {
    const { productId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ success: false, message: "Invalid product id" });
    }

    await User.findByIdAndUpdate(req.user._id, {
      $pull: { wishlist: productId },
    });

    res.status(200).json({ success: true, message: "Removed from wishlist" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

module.exports = { getWishlist, addToWishlist, removeFromWishlist };

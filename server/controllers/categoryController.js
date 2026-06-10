const Category = require("../models/Category");
const mongoose = require("mongoose");
const cloudinary = require("../config/cloudinary");
const fs = require("fs");

const getCategories = async (req, res) => {
  try {
    const categories = await Category.aggregate([
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "category",
          as: "products",
        },
      },
      {
        $addFields: {
          // productsCount: { $size: "$products" },
          productsCount: {
            $cond: {
              if: { $isArray: "$products" },
              then: { $size: "$products" },
              else: 0,
            },
          },
        },
      },
      {
        $project: {
          products: 0,
        },
      },
    ]);

    res.status(200).json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

const getCategoryById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid category ID" });
    }
    const category = await Category.aggregate([
      {
        $match: {
          _id: new mongoose.Types.ObjectId(req.params.id),
        },
      },
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "category",
          as: "products",
        },
      },
      {
        $addFields: {
          productsCount: { $size: "$products" },
        },
      },
      {
        $project: {
          products: 0,
        },
      },
    ]);

    const result = category[0];
    if (!result) {
      return res
        .status(404)
        .json({ success: false, message: "Category not found" });
    }

    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

const createCategory = async (req, res) => {
  try {
    const { name, icon } = req.body;

    const existing = await Category.findOne({ name });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Category already exists",
      });
    }

    const category = new Category({ name, icon: icon || "" });

    if (req.file) {
      const uploadResult = await cloudinary.uploader.upload(req.file.path, {
        folder: "shopavenue/categories",
      });
      category.coverImage = uploadResult.secure_url;
      category.coverPublicId = uploadResult.public_id;
      fs.unlinkSync(req.file.path);
    }

    await category.save();

    res.status(201).json({ success: true, data: category });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Category already exists",
      });
    }
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

const updateCategory = async (req, res) => {
  try {
    const { name, icon } = req.body;

    const category = await Category.findById(req.params.id);
    if (!category) {
      return res
        .status(404)
        .json({ success: false, message: "Category not found" });
    }

    if (icon !== undefined) category.icon = icon;

    if (name) category.name = name;

    if (req.file) {
      if (category.coverPublicId) {
        await cloudinary.uploader.destroy(category.coverPublicId);
      }
      const uploadResult = await cloudinary.uploader.upload(req.file.path, {
        folder: "shopavenue/categories",
      });
      category.coverImage = uploadResult.secure_url;
      category.coverPublicId = uploadResult.public_id;
      fs.unlinkSync(req.file.path);
    }

    await category.save();

    res.status(200).json({ success: true, data: category });
  } catch (error) {
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res
        .status(404)
        .json({ success: false, message: "Category not found" });
    }

    // Check if category has products
    const productCount = await require("../models/Product").countDocuments({
      category: category._id,
    });

    if (productCount > 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete category with existing products",
      });
    }

    if (category.coverPublicId) {
      await cloudinary.uploader.destroy(category.coverPublicId);
    }

    await Category.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

module.exports = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};

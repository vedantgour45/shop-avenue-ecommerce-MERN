const mongoose = require("mongoose");
const Product = require("../models/Product");
const Category = require("../models/Category");
const cloudinary = require("../config/cloudinary");
const fs = require("fs");

const resolveCategoryId = async (categoryInput) => {
  if (!categoryInput) return null;
  if (mongoose.Types.ObjectId.isValid(categoryInput)) return categoryInput;

  const category = await Category.findOne({ name: categoryInput });
  if (!category) return null;
  return category._id;
};

// Get All Products
const getProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const searchQuery = req.query.search;
    const categoryQuery = req.query.category;
    const allowedSortFields = ["name", "price", "rating"];
    const sortBy = allowedSortFields.includes(req.query.sortBy)
      ? req.query.sortBy
      : "name";
    const sortOrder = req.query.sortOrder === "asc" ? 1 : -1;

    const skip = (page - 1) * limit;

    const searchFilter = {};

    if (searchQuery) {
      searchFilter.$or = [
        { name: { $regex: searchQuery, $options: "i" } },
        { description: { $regex: searchQuery, $options: "i" } },
      ];
    }

    if (categoryQuery) {
      const categoryId = await resolveCategoryId(categoryQuery);
      if (!categoryId) {
        return res.status(400).json({
          success: false,
          message: "Invalid category",
        });
      }
      searchFilter.category = categoryId;
    }

    const totalRecords = await Product.countDocuments(searchFilter);

    const products = await Product.find(searchFilter)
      .sort({ [sortBy]: sortOrder })
      .skip(skip)
      .limit(limit)
      .populate("category", "name");

    const totalPages = Math.ceil(totalRecords / limit);
    const hasNext = page < totalPages;
    const hasPrev = page > 1;

    res.status(200).json({
      success: true,
      data: products,
      pagination: {
        totalRecords,
        currentPage: page,
        totalPages,
        limit,
        hasNext,
        hasPrev,
      },
      sorting: {
        sortBy,
        sortOrder: sortOrder === 1 ? "asc" : "desc",
      },
      filters: {
        search: searchQuery,
        category: categoryQuery,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Get Single Product
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate("category", "name");
    if (!product) {
      return res
        .status(404)
        .json({ success: false, message: "Product not found" });
    }
    res.status(200).json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// Add a new Product
const createProduct = async (req, res) => {
  try {
    const { name, description, price, category, stock } = req.body;
    let imageUrl = "";
    let publicId = "";

    if (req.file) {
      const uploadResult = await cloudinary.uploader.upload(req.file.path, {
        folder: "shopavenue/products",
      });

      imageUrl = uploadResult.secure_url;
      publicId = uploadResult.public_id;
      fs.unlinkSync(req.file.path);
    }

    if (
      !name ||
      !description ||
      !category ||
      price == null ||
      stock == null
    ) {
      return res
        .status(400)
        .json({ success: false, message: "All fields except image are required" });
    }

    const categoryId = await resolveCategoryId(category);
    if (!categoryId) {
      return res.status(400).json({
        success: false,
        message: "Invalid category",
      });
    }

    const product = new Product({
      name,
      description,
      price,
      category: categoryId,
      stock,
      imageUrl,
      publicId,
    });

    await product.save();

    await product.populate("category", "name");

    res.status(201).json({ success: true, data: product });
  } catch (error) {
    console.error("Error creating product:", error);
    if (error.name === "ValidationError") {
      return res
        .status(400)
        .json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, category, stock } = req.body;

    if (
      !name &&
      !description &&
      !category &&
      price == null &&
      stock == null &&
      !req.file
    ) {
      return res
        .status(400)
        .json({ success: false, message: "No fields provided for update" });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res
        .status(404)
        .json({ success: false, message: "Product not found" });
    }

    if (category) {
      const categoryId = await resolveCategoryId(category);
      if (!categoryId) {
        return res.status(400).json({
          success: false,
          message: "Invalid category",
        });
      }
      product.category = categoryId;
    }

    product.name = name ?? product.name;
    product.description = description ?? product.description;
    product.price = price ?? product.price;
    product.stock = stock ?? product.stock;

    if (req.file) {
      if (product.publicId) {
        await cloudinary.uploader.destroy(product.publicId);
      }

      const uploadResult = await cloudinary.uploader.upload(req.file.path, {
        folder: "shopavenue/products",
      });

      product.imageUrl = uploadResult.secure_url;
      product.publicId = uploadResult.public_id;
      fs.unlinkSync(req.file.path);
    }

    const updatedProduct = await product.save();
    await updatedProduct.populate("category", "name");
    res.status(200).json({ success: true, data: updatedProduct });
  } catch (error) {
    console.error("Error updating product:", error);
    if (error.name === "ValidationError") {
      return res
        .status(400)
        .json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id);

    if (!product) {
      return res
        .status(404)
        .json({ success: false, message: "Product not found" });
    }

    // delete image from cloudinary
    if (product.publicId) {
      await cloudinary.uploader.destroy(product.publicId);
    }

    await product.deleteOne();

    res
      .status(200)
      .json({ success: true, message: "Product deleted successfully" });
  } catch (error) {
    console.error("Error deleting product:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};

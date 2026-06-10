const mongoose = require("mongoose");
const Category = require("./Category");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    stock: {
      type: Number,
      required: true,
      default: 0,
    },
    imageUrl: {
      type: String,
    },
    publicId: {
      type: String,
    },
    rating: {
      type: Number,
      default: 0,
    },
    numReviews: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

productSchema.pre("save", async function () {
  if (this.isModified("category")) {
    const exists = await Category.findById(this.category);
    if (!exists) {
      const error = new Error("Invalid category");
      error.name = "ValidationError";
      throw error;
    }
  }
});

module.exports = mongoose.model("Product", productSchema);

import { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { Heart, ShoppingCart, Star, Minus, Plus } from "lucide-react";
import {
  addToCart,
  updateQuantity,
  selectCartItems,
} from "@/store/slices/cartSlice";
import { useWishlist } from "@/hooks/useWishlist";
import { formatCurrency, cn } from "@/utils";
import { showSuccess, showError } from '@/lib/toast'

import fallbackImg from "@/assets/productFallback.png";

export default function ProductCard({
  product,
  aspectClass = "aspect-square",
}) {
  const dispatch = useDispatch();
  const cartItems = useSelector(selectCartItems);
  const inCart = cartItems.find((i) => i._id === product._id);
  const qty = inCart?.quantity || 0;

  const { isWishlisted, toggle } = useWishlist();
  const wished = isWishlisted(product._id);
  const [imgLoaded, setImgLoaded] = useState(false);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock === 0) {
      showError("Product is out of stock");
      return;
    }
    dispatch(addToCart(product));
    showSuccess("Added to cart!");
  };

  const changeQty = (e, next) => {
    e.preventDefault();
    e.stopPropagation();
    if (next > product.stock) {
      showError(`Only ${product.stock} in stock`);
      return;
    }
    dispatch(updateQuantity({ id: product._id, quantity: next }));
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggle(product);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="group relative rounded-xl border border-(--border-strong) bg-(--bg-card) overflow-hidden card-hover"
    >
      <Link to={`/products/${product._id}`} className="block">
        {/* Image */}
        <div
          className={cn(
            "relative overflow-hidden bg-(--bg-secondary)",
            aspectClass,
          )}
        >
          {!imgLoaded && <div className="absolute inset-0 skeleton" />}
          <img
            src={product.imageUrl || fallbackImg}
            alt={product.name}
            onError={(e) => { e.target.src = fallbackImg; e.target.onerror = null; }}
            className={cn(
              "w-full h-full object-cover transition-transform duration-1400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.12]",
              imgLoaded ? "opacity-100" : "opacity-0",
            )}
            onLoad={() => setImgLoaded(true)}
          />

          {/* Wishlist */}
          <div className="absolute top-3 right-3">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={handleWishlist}
              aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
              className={cn(
                "h-9 w-9 rounded-full flex items-center justify-center shadow-sm backdrop-blur-md border transition-all cursor-pointer",
                wished
                  ? "bg-[#dc2626] border-[#dc2626] text-white"
                  : "bg-white/90 border-white/40 text-gray-600 hover:bg-white",
              )}
            >
              <Heart className={cn("h-4 w-4", wished && "fill-current")} />
            </motion.button>
          </div>
        </div>

        {/* Info */}
        <div className="p-4">
          <p className="text-xs text-(--text-muted) mb-1">
            {product.category?.name || "Uncategorized"}
          </p>
          <h3 className="font-medium text-(--text-primary) line-clamp-2 text-sm leading-snug mb-2">
            {product.name}
          </h3>

          {/* Rating */}
          {product.numReviews > 0 ? (
            <div className="flex items-center gap-1 mb-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={cn(
                    "h-3.5 w-3.5",
                    star <= Math.round(product.rating)
                      ? "fill-amber-400 text-amber-400"
                      : "text-(--border-strong)",
                  )}
                />
              ))}
              <span className="text-xs text-(--text-muted) ml-1">
                {product.rating?.toFixed(1)} ({product.numReviews})
              </span>
            </div>
          ) : (
            <p className="text-xs text-(--text-muted) mb-2">No reviews yet</p>
          )}

          {/* Price (with stock status beneath) + compact cart control */}
          <div className="flex items-end justify-between gap-2">
            <div className="min-w-0">
              <span className="font-semibold text-(--text-primary) text-base block leading-none">
                {formatCurrency(product.price)}
              </span>
              {product.stock === 0 ? (
                <span className="text-xs font-medium text-[#dc2626] block mt-1.5">
                  Out of stock
                </span>
              ) : product.stock <= 10 ? (
                <span className="text-xs font-medium text-[#16a34a] block mt-1.5">
                  Only {product.stock} item{product.stock !== 1 ? "s" : ""} left
                </span>
              ) : null}
            </div>

            {qty > 0 ? (
              <div className="inline-flex items-center rounded-full border border-(--border-strong) shrink-0 h-9">
                <button
                  onClick={(e) => changeQty(e, qty - 1)}
                  aria-label="Decrease quantity"
                  className="h-full w-8 flex items-center justify-center text-(--text-secondary) hover:text-(--accent) rounded-l-full cursor-pointer transition-colors"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="text-sm font-semibold text-(--text-primary) w-6 text-center tabular-nums">
                  {qty}
                </span>
                <button
                  onClick={(e) => changeQty(e, qty + 1)}
                  disabled={qty >= product.stock}
                  aria-label="Increase quantity"
                  className="h-full w-8 flex items-center justify-center text-(--text-secondary) hover:text-(--accent) rounded-r-full cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                aria-label={
                  product.stock === 0 ? "Out of stock" : "Add to cart"
                }
                className="h-9 w-9 shrink-0 rounded-full bg-linear-to-br from-[#d9ad5e] to-[#a87519] text-white flex items-center justify-center shadow-[0_4px_12px_-3px_rgba(176,125,26,0.5)] hover:brightness-105 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
              >
                <ShoppingCart className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

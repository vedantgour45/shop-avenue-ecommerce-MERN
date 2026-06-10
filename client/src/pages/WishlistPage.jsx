import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingCart, Trash2, ArrowRight } from "lucide-react";
import { useWishlist } from "@/hooks/useWishlist";
import { addToCart } from "@/store/slices/cartSlice";
import { Button } from "@/components/ui/Button";
import { formatCurrency } from "@/utils";
import { ConfirmModal } from "@/components/ui/Modal";
import { useState } from "react";
import { showSuccess, showError } from '@/lib/toast'
import fallbackImg from "@/assets/productFallback.png";

export default function WishlistPage() {
  const { items, remove } = useWishlist();
  const dispatch = useDispatch();
  const [removeTarget, setRemoveTarget] = useState(null);

  const handleMoveToCart = (item) => {
    if (item.stock === 0) {
      showError("Product is out of stock");
      return;
    }
    dispatch(addToCart(item));
    showSuccess("Added to cart!");
  };

  const handleRemove = (id) => {
    remove(id);
    setRemoveTarget(null);
    showSuccess("Removed from wishlist");
  };

  if (items.length === 0) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center page-enter">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center"
        >
          <div className="text-8xl mb-6">💝</div>
          <h2 className="text-2xl font-bold text-(--text-primary) mb-3">
            Your wishlist is empty
          </h2>
          <p className="text-(--text-secondary) mb-8 max-w-sm mx-auto">
            Save products you love for later by clicking the heart icon.
          </p>
          <Link to="/products">
            <Button size="lg">
              Explore Products <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen page-enter">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold font-serif text-(--text-primary)">
            Wishlist
            <span className="text-lg font-normal text-(--text-muted) ml-3">
              ({items.length})
            </span>
          </h1>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence>
            {items.map((item) => (
              <motion.div
                key={item._id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="group rounded-2xl border border-(--border) bg-(--bg-card) overflow-hidden card-hover"
              >
                <Link to={`/products/${item._id}`} className="block">
                  <div className="relative aspect-square bg-(--bg-secondary) overflow-hidden">
                    <img
                      src={item.imageUrl || fallbackImg}
                      alt={item.name}
                      onError={(e) => { e.target.src = fallbackImg; e.target.onerror = null; }}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    {item.stock === 0 && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <span className="text-white text-sm font-medium bg-black/60 px-3 py-1 rounded-full">
                          Out of Stock
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-(--text-muted) mb-1">
                      {item.category?.name}
                    </p>
                    <h3 className="font-medium text-(--text-primary) text-sm line-clamp-2 mb-2">
                      {item.name}
                    </h3>
                    <p className="font-bold text-(--text-primary)">
                      {formatCurrency(item.price)}
                    </p>
                  </div>
                </Link>
                <div className="px-4 pb-4 flex gap-2">
                  <Button
                    onClick={() => handleMoveToCart(item)}
                    disabled={item.stock === 0}
                    size="sm"
                    variant="secondary"
                    className="flex-1"
                  >
                    <ShoppingCart className="h-4 w-4" /> Add to Cart
                  </Button>
                  <button
                    onClick={() => setRemoveTarget(item._id)}
                    className="p-2 rounded-xl text-(--text-muted) hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 border border-(--border) transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      <ConfirmModal
        open={!!removeTarget}
        onClose={() => setRemoveTarget(null)}
        onConfirm={() => handleRemove(removeTarget)}
        title="Remove from Wishlist"
        message="Are you sure you want to remove this item from your wishlist?"
        confirmLabel="Remove"
        variant="danger"
      />
    </div>
  );
}

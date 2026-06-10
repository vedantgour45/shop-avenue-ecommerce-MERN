import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, Minus, Plus, ArrowRight, Tag } from "lucide-react";
import {
  selectCartItems,
  selectCartTotal,
  updateQuantity,
  removeFromCart,
} from "@/store/slices/cartSlice";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/Modal";
import { formatCurrency, SHIPPING_FEE, FREE_SHIPPING_THRESHOLD } from "@/utils";
import { useState } from "react";
import { showSuccess, showError } from '@/lib/toast'
import { useAuth } from "@/hooks/useAuth";
import fallbackImg from "@/assets/productFallback.png";

export default function CartPage() {
  const items = useSelector(selectCartItems);
  const total = useSelector(selectCartTotal);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [removeTarget, setRemoveTarget] = useState(null);

  const shipping =
    total > 0 && total < FREE_SHIPPING_THRESHOLD ? SHIPPING_FEE : 0;
  const grandTotal = total + shipping;

  const handleRemove = (id) => {
    dispatch(removeFromCart(id));
    setRemoveTarget(null);
    showSuccess("Item removed from cart");
  };

  const handleCheckout = () => {
    if (!isAuthenticated) {
      showError("Please log in to checkout");
      navigate("/login");
      return;
    }
    navigate("/checkout");
  };

  if (items.length === 0) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center page-enter">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, type: "spring" }}
          className="text-center"
        >
          <div className="text-8xl mb-6">🛒</div>
          <h2 className="text-2xl font-bold text-(--text-primary) mb-3">
            Your cart is empty
          </h2>
          <p className="text-(--text-secondary) mb-8 max-w-sm mx-auto">
            Looks like you haven't added anything yet. Start shopping and
            discover amazing products.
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="text-3xl font-bold font-serif text-(--text-primary) mb-8">
          Shopping Cart
          <span className="text-lg font-normal text-(--text-muted) ml-3">
            ({items.length} items)
          </span>
        </h1>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Items */}
          <div className="flex-1 space-y-4">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div
                  key={item._id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="flex gap-4 p-5 rounded-2xl border border-(--border) bg-(--bg-card)"
                >
                  <Link to={`/products/${item._id}`} className="shrink-0">
                    <img
                      src={item.imageUrl || fallbackImg}
                      alt={item.name}
                      onError={(e) => { e.target.src = fallbackImg; e.target.onerror = null; }}
                      className="h-24 w-24 rounded-xl object-cover bg-(--bg-secondary)"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link to={`/products/${item._id}`} className="block">
                      <h3 className="font-medium text-(--text-primary) line-clamp-2 hover:text-(--accent) transition-colors">
                        {item.name}
                      </h3>
                    </Link>
                    <p className="text-sm text-(--text-muted) mt-1">
                      {item.category?.name || "Uncategorized"}
                    </p>
                    <p className="text-sm text-(--text-muted) mt-0.5">
                      {formatCurrency(item.price)} each
                    </p>

                    <div className="flex items-center justify-between mt-4">
                      {/* Qty */}
                      <div className="flex items-center border border-(--border) rounded-xl overflow-hidden">
                        <button
                          onClick={() =>
                            dispatch(
                              updateQuantity({
                                id: item._id,
                                quantity: item.quantity - 1,
                              }),
                            )
                          }
                          className="px-3 py-1.5 text-(--text-secondary) hover:bg-(--bg-secondary) transition-colors"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-4 py-1.5 text-sm font-medium text-(--text-primary) min-w-[40px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            dispatch(
                              updateQuantity({
                                id: item._id,
                                quantity: item.quantity + 1,
                              }),
                            )
                          }
                          disabled={item.quantity >= item.stock}
                          className="px-3 py-1.5 text-(--text-secondary) hover:bg-(--bg-secondary) transition-colors disabled:opacity-40"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="font-bold text-(--text-primary)">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                        <button
                          onClick={() => setRemoveTarget(item._id)}
                          className="p-2 rounded-xl text-(--text-muted) hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Order Summary */}
          <div className="lg:w-80 shrink-0">
            <div className="sticky top-24 rounded-2xl border border-(--border) bg-(--bg-card) p-6">
              <h2 className="text-lg font-semibold text-(--text-primary) mb-6">
                Order Summary
              </h2>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-(--text-secondary)">
                    Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)
                  </span>
                  <span className="text-(--text-primary) font-medium">
                    {formatCurrency(total)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-(--text-secondary)">Shipping</span>
                  <span
                    className={
                      shipping === 0
                        ? "text-emerald-500 font-medium"
                        : "text-(--text-primary) font-medium"
                    }
                  >
                    {shipping === 0 ? "FREE" : formatCurrency(shipping)}
                  </span>
                </div>
                {total < FREE_SHIPPING_THRESHOLD && total > 0 && (
                  <div className="text-xs text-(--text-muted) bg-(--bg-secondary) rounded-xl px-3 py-2">
                    <Tag className="inline h-3 w-3 mr-1" />
                    Add {formatCurrency(FREE_SHIPPING_THRESHOLD - total)} more
                    for FREE shipping!
                  </div>
                )}
                <div className="border-t border-(--border) pt-3 flex justify-between">
                  <span className="font-semibold text-(--text-primary)">
                    Total
                  </span>
                  <span className="font-bold text-xl text-(--text-primary)">
                    {formatCurrency(grandTotal)}
                  </span>
                </div>
              </div>

              <Button onClick={handleCheckout} size="lg" className="w-full">
                Proceed to Checkout <ArrowRight className="h-5 w-5" />
              </Button>

              <Link
                to="/products"
                className="block text-center text-sm text-(--accent) hover:underline mt-4"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={!!removeTarget}
        onClose={() => setRemoveTarget(null)}
        onConfirm={() => handleRemove(removeTarget)}
        title="Remove Item"
        message="Are you sure you want to remove this item from your cart?"
        confirmLabel="Remove"
        variant="danger"
      />
    </div>
  );
}

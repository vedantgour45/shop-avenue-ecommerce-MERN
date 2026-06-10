import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useQuery, useMutation } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  ShoppingCart,
  Heart,
  Star,
  Truck,
  Shield,
  Package,
  Minus,
  Plus,
  MessageSquare,
} from "lucide-react";
import { useProduct, useProductReviews } from "@/hooks/useQueries";
import { addToCart } from "@/store/slices/cartSlice";
import { useWishlist } from "@/hooks/useWishlist";
import { useAuth } from "@/hooks/useAuth";
import { queryClient } from "@/providers/QueryProvider";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatCurrency, formatDate, getErrorMessage, cn } from "@/utils";
import * as api from "@/api/services";
import { showSuccess, showError } from '@/lib/toast'
import fallbackImg from "@/assets/productFallback.png";

function Stars({ value, size = "h-4 w-4" }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={cn(
            size,
            s <= Math.round(value)
              ? "fill-amber-400 text-amber-400"
              : "text-(--border-strong)",
          )}
        />
      ))}
    </div>
  );
}

function ReviewForm({ productId, existing }) {
  const [rating, setRating] = useState(existing?.rating || 0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState(existing?.comment || "");

  const mutation = useMutation({
    mutationFn: (payload) => api.createReview(productId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews", productId] });
      queryClient.invalidateQueries({ queryKey: ["product", productId] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      showSuccess(existing ? "Review updated" : "Thanks for your review!");
    },
    onError: (err) => showError(getErrorMessage(err)),
  });

  const submit = (e) => {
    e.preventDefault();
    if (!rating) {
      showError("Please select a rating");
      return;
    }
    mutation.mutate({ rating, comment });
  };

  return (
    <form
      onSubmit={submit}
      className="rounded-xl border border-(--border-strong) bg-(--bg-card) p-5"
    >
      <h3 className="font-semibold text-(--text-primary) mb-1">
        {existing ? "Update your review" : "Write a review"}
      </h3>
      <p className="text-sm text-(--text-muted) mb-4">
        You purchased this product - share your experience.
      </p>

      <div className="flex items-center gap-1 mb-4">
        {[1, 2, 3, 4, 5].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setRating(s)}
            onMouseEnter={() => setHover(s)}
            onMouseLeave={() => setHover(0)}
            aria-label={`${s} star${s > 1 ? "s" : ""}`}
            className="p-0.5 cursor-pointer"
          >
            <Star
              className={cn(
                "h-7 w-7 transition-colors",
                s <= (hover || rating)
                  ? "fill-amber-400 text-amber-400"
                  : "text-(--border-strong)",
              )}
            />
          </button>
        ))}
      </div>

      <Textarea
        placeholder="What did you think? (optional)"
        rows={3}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />

      <div className="mt-4">
        <Button type="submit" loading={mutation.isPending}>
          {existing ? "Update Review" : "Submit Review"}
        </Button>
      </div>
    </form>
  );
}

function ReviewsSection({ productId }) {
  const { user, isAuthenticated } = useAuth();
  const { data, isLoading } = useProductReviews(productId);
  const reviews = data?.data || [];

  // Eligibility: did this user purchase the product? (no extra endpoint needed)
  const { data: ordersData } = useQuery({
    queryKey: ["my-orders"],
    queryFn: () => api.getMyOrders().then((r) => r.data),
    enabled: isAuthenticated,
  });
  const orders = ordersData?.orders || [];
  const hasPurchased = orders.some(
    (o) =>
      o.status !== "cancelled" &&
      o.items?.some((it) => (it.productId?._id || it.productId) === productId),
  );

  const myReview = reviews.find((r) => r.user === user?._id);
  const avg = reviews.length
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : 0;

  return (
    <div className="mt-16 border-t border-(--border) pt-12">
      <h2 className="text-2xl font-semibold tracking-tight text-(--text-primary) mb-6">
        Reviews
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Summary + form */}
        <div className="space-y-6">
          <div className="rounded-xl border border-(--border-strong) bg-(--bg-card) p-5">
            {reviews.length > 0 ? (
              <div className="flex items-center gap-4">
                <span className="text-4xl font-semibold text-(--text-primary)">
                  {avg.toFixed(1)}
                </span>
                <div>
                  <Stars value={avg} />
                  <p className="text-sm text-(--text-muted) mt-1">
                    {reviews.length} review{reviews.length !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 text-(--text-muted)">
                <MessageSquare className="h-5 w-5" />
                <p className="text-sm">No reviews yet</p>
              </div>
            )}
          </div>

          {isAuthenticated && hasPurchased && (
            <ReviewForm productId={productId} existing={myReview} />
          )}
          {isAuthenticated && !hasPurchased && (
            <p className="text-sm text-(--text-muted)">
              Only customers who purchased this product can leave a review.
            </p>
          )}
          {!isAuthenticated && (
            <p className="text-sm text-(--text-muted)">
              <Link to="/login" className="text-(--accent) hover:underline">
                Sign in
              </Link>{" "}
              to review products you've bought.
            </p>
          )}
        </div>

        {/* Review list */}
        <div className="lg:col-span-2">
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center rounded-xl border border-dashed border-(--border-strong)">
              <div className="text-4xl mb-3">📝</div>
              <p className="text-(--text-primary) font-medium">
                No reviews yet
              </p>
              <p className="text-sm text-(--text-muted) mt-1">
                Be the first to share your thoughts.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((r) => (
                <div
                  key={r._id}
                  className="rounded-xl border border-(--border) bg-(--bg-card) p-5"
                >
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-(--accent) flex items-center justify-center text-(--on-accent) text-xs font-bold">
                        {r.name?.charAt(0)?.toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-(--text-primary)">
                          {r.name}
                        </p>
                        <p className="text-xs text-(--text-muted)">
                          {formatDate(r.createdAt)}
                        </p>
                      </div>
                    </div>
                    <Stars value={r.rating} size="h-3.5 w-3.5" />
                  </div>
                  {r.comment && (
                    <p className="text-sm text-(--text-secondary) leading-relaxed">
                      {r.comment}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductDetailsPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [imgLoaded, setImgLoaded] = useState(false);

  const { data, isLoading, isError } = useProduct(id);
  const product = data?.data;
  const { isWishlisted, toggle } = useWishlist();
  const wished = isWishlisted(product?._id);

  if (isError) {
    return (
      <div className="min-h-screen flex items-center justify-center page-enter">
        <div className="text-center">
          <div className="text-6xl mb-4">😕</div>
          <h2 className="text-2xl font-semibold tracking-tight text-(--text-primary) mb-2">
            Product Not Found
          </h2>
          <p className="text-(--text-secondary) mb-6">
            The product you're looking for doesn't exist.
          </p>
          <Button onClick={() => navigate("/products")}>
            Back to Products
          </Button>
        </div>
      </div>
    );
  }

  const handleAddToCart = () => {
    if (!product || product.stock === 0) return;
    for (let i = 0; i < quantity; i++) {
      dispatch(addToCart(product));
    }
    showSuccess(`${quantity} item${quantity > 1 ? "s" : ""} added to cart!`);
  };

  const handleBuyNow = () => {
    handleAddToCart();
    navigate("/cart");
  };

  return (
    <div className="min-h-screen page-enter">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-(--text-muted) mb-8">
          <Link to="/" className="hover:text-(--accent) transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link
            to="/products"
            className="hover:text-(--accent) transition-colors"
          >
            Products
          </Link>
          <span>/</span>
          <span className="text-(--text-primary)">
            {isLoading ? "..." : product?.name}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Image */}
          <div className="sticky top-24">
            <div className="relative rounded-xl overflow-hidden bg-(--bg-secondary) aspect-square border border-(--border)">
              {!imgLoaded && <div className="absolute inset-0 skeleton" />}
              {isLoading ? (
                <Skeleton className="w-full h-full rounded-none" />
              ) : (
                <motion.img
                  initial={{ scale: 1.05, opacity: 0 }}
                  animate={{
                    scale: imgLoaded ? 1 : 1.05,
                    opacity: imgLoaded ? 1 : 0,
                  }}
                  transition={{ duration: 0.5 }}
                  src={product?.imageUrl || fallbackImg}
                  alt={product?.name}
                  onError={(e) => { e.target.src = fallbackImg; e.target.onerror = null; }}
                  className="w-full h-full object-cover"
                  onLoad={() => setImgLoaded(true)}
                />
              )}
            </div>
          </div>

          {/* Details */}
          <div className="py-4">
            {isLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-8 w-40" />
                <Skeleton className="h-20 w-full" />
              </div>
            ) : (
              <>
                {/* Category */}
                <div className="flex items-center gap-3 mb-4">
                  <Link
                    to={`/products?category=${product?.category?._id}`}
                    className="text-sm text-(--accent) bg-(--accent-subtle) px-3 py-1 rounded-full font-medium hover:opacity-80 transition-opacity"
                  >
                    {product?.category?.name || "Uncategorized"}
                  </Link>
                  {product?.stock === 0 && (
                    <span className="text-sm text-[#dc2626] bg-red-50 dark:bg-red-900/20 px-3 py-1 rounded-full font-medium">
                      Out of stock
                    </span>
                  )}
                  {product?.stock > 0 && product?.stock <= 10 && (
                    <span className="text-sm text-[#16a34a] bg-emerald-50 dark:bg-emerald-900/20 px-3 py-1 rounded-full font-medium">
                      Only {product.stock} item{product.stock !== 1 ? "s" : ""}{" "}
                      left
                    </span>
                  )}
                </div>

                <h1 className="text-3xl font-semibold tracking-tight text-(--text-primary) mb-4 leading-tight">
                  {product?.name}
                </h1>

                {/* Rating */}
                <div className="flex items-center gap-3 mb-4">
                  {product?.numReviews > 0 ? (
                    <>
                      <Stars value={product.rating} />
                      <span className="text-sm text-(--text-muted)">
                        {product.rating.toFixed(1)} ({product.numReviews} review
                        {product.numReviews !== 1 ? "s" : ""})
                      </span>
                    </>
                  ) : (
                    <span className="text-sm text-(--text-muted)">
                      No reviews yet
                    </span>
                  )}
                </div>

                {/* Price */}
                <div className="flex items-end gap-3 mb-6">
                  <span className="text-4xl font-semibold text-(--text-primary)">
                    {formatCurrency(product?.price)}
                  </span>
                </div>

                {/* Description */}
                <p className="text-(--text-secondary) leading-relaxed mb-8">
                  {product?.description}
                </p>

                {/* Quantity */}
                {product?.stock > 0 && (
                  <div className="flex items-center gap-4 mb-6">
                    <span className="text-sm font-medium text-(--text-primary)">
                      Quantity:
                    </span>
                    <div className="flex items-center border border-(--border-strong) rounded-lg overflow-hidden bg-(--bg-card)">
                      <button
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="px-4 py-2.5 text-(--text-secondary) hover:bg-(--bg-secondary) transition-colors cursor-pointer"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="px-4 py-2.5 text-sm font-medium text-(--text-primary) min-w-[48px] text-center">
                        {quantity}
                      </span>
                      <button
                        onClick={() =>
                          setQuantity((q) => Math.min(product.stock, q + 1))
                        }
                        className="px-4 py-2.5 text-(--text-secondary) hover:bg-(--bg-secondary) transition-colors cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3 mb-8">
                  <Button
                    onClick={handleAddToCart}
                    disabled={product?.stock === 0}
                    size="lg"
                    variant="secondary"
                    className="flex-1"
                  >
                    <ShoppingCart className="h-5 w-5" />
                    {product?.stock === 0 ? "Out of Stock" : "Add to Cart"}
                  </Button>
                  <Button
                    onClick={handleBuyNow}
                    disabled={product?.stock === 0}
                    size="lg"
                    className="flex-1"
                  >
                    Buy Now
                  </Button>
                  <button
                    onClick={() => toggle(product)}
                    aria-label={
                      wished ? "Remove from wishlist" : "Add to wishlist"
                    }
                    className={cn(
                      "h-12 w-12 rounded-full border flex items-center justify-center transition-all shrink-0 cursor-pointer",
                      wished
                        ? "bg-[#dc2626] border-[#dc2626] text-white"
                        : "border-(--border-strong) text-(--text-muted) hover:border-[#dc2626] hover:text-[#dc2626]",
                    )}
                  >
                    <Heart
                      className={cn("h-5 w-5", wished && "fill-current")}
                    />
                  </button>
                </div>

                {/* Features */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { icon: Truck, label: "Free Delivery", sub: "On ₹999+" },
                    { icon: Shield, label: "Secure Payment", sub: "Razorpay" },
                    { icon: Package, label: "Easy Returns", sub: "30 days" },
                  ].map((f) => (
                    <div
                      key={f.label}
                      className="flex flex-col items-center gap-2 p-3 rounded-lg bg-(--bg-secondary) text-center"
                    >
                      <f.icon className="h-5 w-5 text-(--accent)" />
                      <div>
                        <p className="text-xs font-medium text-(--text-primary)">
                          {f.label}
                        </p>
                        <p className="text-xs text-(--text-muted)">{f.sub}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Reviews */}
        {!isLoading && product && <ReviewsSection productId={id} />}
      </div>
    </div>
  );
}

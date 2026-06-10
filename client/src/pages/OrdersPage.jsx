import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Package, ArrowRight, Clock } from "lucide-react";
import { useMyOrders } from "@/hooks/useQueries";
import { OrderStatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatCurrency, formatDate } from "@/utils";
import fallbackImg from "@/assets/productFallback.png";

export default function OrdersPage() {
  const { data, isLoading } = useMyOrders();
  const orders = data?.orders || [];

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-10 space-y-4">
        <Skeleton className="h-9 w-48 mb-8" />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="rounded-2xl border border-(--border) p-5">
            <div className="flex justify-between mb-3">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
            <Skeleton className="h-4 w-48 mb-2" />
            <Skeleton className="h-5 w-24" />
          </div>
        ))}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center page-enter">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center"
        >
          <div className="text-8xl mb-6">📦</div>
          <h2 className="text-2xl font-bold text-(--text-primary) mb-3">
            No orders yet
          </h2>
          <p className="text-(--text-secondary) mb-8">
            Once you make a purchase, your orders will appear here.
          </p>
          <Link to="/products">
            <Button size="lg">
              Start Shopping <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen page-enter">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="text-3xl font-bold font-serif text-(--text-primary) mb-8">
          My Orders
        </h1>

        <div className="space-y-4">
          {orders.map((order, i) => (
            <motion.div
              key={order._id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
            >
              <Link
                to={`/orders/${order._id}`}
                className="block rounded-2xl border border-(--border) bg-(--bg-card) p-5 hover:border-(--accent) transition-colors group"
              >
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Package className="h-4 w-4 text-(--accent)" />
                      <span className="text-sm font-medium text-(--text-primary)">
                        Order #{order._id.slice(-8).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-(--text-muted)">
                      <Clock className="h-3.5 w-3.5" />
                      {formatDate(order.createdAt)}
                    </div>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </div>

                <div className="flex items-center gap-3 mb-4 overflow-x-auto pb-1">
                  {order.items?.slice(0, 4).map((item) => (
                    <div
                      key={item._id}
                      className="shrink-0 h-14 w-14 rounded-xl bg-(--bg-secondary) overflow-hidden"
                    >
                      <img
                        src={item.productId?.imageUrl || fallbackImg}
                        alt=""
                        onError={(e) => { e.target.src = fallbackImg; e.target.onerror = null; }}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ))}
                  {order.items?.length > 4 && (
                    <div className="shrink-0 h-14 w-14 rounded-xl bg-(--bg-secondary) flex items-center justify-center text-sm font-medium text-(--text-muted)">
                      +{order.items.length - 4}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-sm text-(--text-muted)">
                      {order.items?.length} item
                      {order.items?.length !== 1 ? "s" : ""}
                    </span>
                    <span className="font-bold text-(--text-primary) ml-4 text-lg">
                      {formatCurrency(order.totalAmount)}
                    </span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-(--text-muted) group-hover:text-(--accent) transition-colors" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

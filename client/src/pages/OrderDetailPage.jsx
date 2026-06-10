import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Package,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
} from "lucide-react";
import { useOrder } from "@/hooks/useQueries";
import { OrderStatusBadge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatCurrency, formatDate } from "@/utils";
import fallbackImg from "@/assets/productFallback.png";

const STATUS_STEPS = ["pending", "processing", "shipped", "delivered"];

function OrderTimeline({ status }) {
  if (status === "cancelled") {
    return (
      <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900">
        <XCircle className="h-6 w-6 text-red-500 shrink-0" />
        <div>
          <p className="font-medium text-red-700 dark:text-red-400">
            Order Cancelled
          </p>
          <p className="text-sm text-red-500">This order has been cancelled.</p>
        </div>
      </div>
    );
  }

  const currentIndex = STATUS_STEPS.indexOf(status);

  return (
    <div className="relative">
      <div className="flex items-start justify-between gap-0">
        {STATUS_STEPS.map((step, idx) => {
          const done = idx <= currentIndex;
          const icons = {
            pending: Clock,
            processing: Package,
            shipped: Truck,
            delivered: CheckCircle,
          };
          const Icon = icons[step];
          return (
            <div key={step} className="flex-1 flex flex-col items-center gap-2">
              <div className="relative flex items-center w-full">
                {idx > 0 && (
                  <div
                    className={`h-0.5 flex-1 ${idx <= currentIndex ? "bg-(--accent)" : "bg-(--border)"} transition-colors duration-500`}
                  />
                )}
                <div
                  className={`h-9 w-9 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                    done
                      ? "bg-(--accent) text-(--on-accent) shadow-md shadow-(--accent)/30"
                      : "bg-(--bg-secondary) text-(--text-muted) border border-(--border)"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                {idx < STATUS_STEPS.length - 1 && (
                  <div
                    className={`h-0.5 flex-1 ${idx < currentIndex ? "bg-(--accent)" : "bg-(--border)"} transition-colors duration-500`}
                  />
                )}
              </div>
              <span
                className={`text-xs font-medium text-center capitalize ${done ? "text-(--accent)" : "text-(--text-muted)"}`}
              >
                {step}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function OrderDetailPage() {
  const { id } = useParams();
  const { data, isLoading, isError } = useOrder(id);
  const order = data?.order;

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">😕</div>
          <h2 className="text-xl font-bold text-(--text-primary) mb-2">
            Order not found
          </h2>
          <Link to="/orders">
            <p className="text-(--accent)">Back to orders</p>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen page-enter">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <Link
          to="/orders"
          className="flex items-center gap-2 text-sm text-(--text-muted) hover:text-(--text-primary) mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Orders
        </Link>

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold font-serif text-(--text-primary)">
              Order #{order._id.slice(-8).toUpperCase()}
            </h1>
            <p className="text-sm text-(--text-muted) mt-1">
              Placed on {formatDate(order.createdAt)}
            </p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        {/* Timeline */}
        <div className="rounded-2xl border border-(--border) bg-(--bg-card) p-6 mb-6">
          <h2 className="text-base font-semibold text-(--text-primary) mb-6">
            Order Status
          </h2>
          <OrderTimeline status={order.status} />
        </div>

        {/* Items */}
        <div className="rounded-2xl border border-(--border) bg-(--bg-card) p-6 mb-6">
          <h2 className="text-base font-semibold text-(--text-primary) mb-4">
            Items ({order.items?.length})
          </h2>
          <div className="space-y-4">
            {order.items?.map((item) => (
              <div key={item._id} className="flex gap-4 items-center">
                <div className="h-16 w-16 rounded-xl bg-(--bg-secondary) shrink-0 overflow-hidden">
                  <img
                    src={item.productId?.imageUrl || fallbackImg}
                    alt=""
                    onError={(e) => { e.target.src = fallbackImg; e.target.onerror = null; }}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-(--text-primary) text-sm">
                    {item.productId?.name || "Product"}
                  </p>
                  <p className="text-xs text-(--text-muted)">
                    Qty: {item.quantity}
                  </p>
                </div>
                <span className="font-medium text-(--text-primary) shrink-0">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-(--border) mt-4 pt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-(--text-secondary)">Subtotal</span>
              <span className="text-(--text-primary)">
                {formatCurrency(order.totalAmount)}
              </span>
            </div>
            <div className="flex justify-between font-bold">
              <span className="text-(--text-primary)">Total Paid</span>
              <span className="text-(--text-primary) text-lg">
                {formatCurrency(order.totalAmount)}
              </span>
            </div>
          </div>
        </div>

        {/* Address */}
        {order.address && (
          <div className="rounded-2xl border border-(--border) bg-(--bg-card) p-6">
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="h-5 w-5 text-(--accent)" />
              <h2 className="text-base font-semibold text-(--text-primary)">
                Delivery Address
              </h2>
            </div>
            <div className="text-sm text-(--text-secondary) space-y-0.5">
              <p className="font-medium text-(--text-primary)">
                {order.address.recipentName}
              </p>
              <p>{order.address.street}</p>
              <p>
                {order.address.city}, {order.address.state} -{" "}
                {order.address.pinCode}
              </p>
              <p>{order.address.country}</p>
              <p className="mt-2">📞 {order.address.recipentPhone}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  Shield,
  Package,
  Heart,
  ShoppingCart,
  LogOut,
  LayoutDashboard,
  ChevronRight,
  Clock,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useMyOrders } from "@/hooks/useQueries";
import { useWishlist } from "@/hooks/useWishlist";
import { logout } from "@/store/slices/authSlice";
import { selectCartCount } from "@/store/slices/cartSlice";
import { Button } from "@/components/ui/Button";
import { OrderStatusBadge } from "@/components/ui/Badge";
import { formatCurrency, formatDate } from "@/utils";
import * as api from "@/api/services";
import { showSuccess } from '@/lib/toast'

function StatTile({ icon: Icon, label, value, to }) {
  const content = (
    <div className="flex items-center gap-4 rounded-2xl border border-(--border) bg-(--bg-card) p-5 hover:border-(--accent) transition-colors h-full">
      <div className="h-11 w-11 rounded-xl bg-(--accent-subtle) flex items-center justify-center shrink-0">
        <Icon className="h-5 w-5 text-(--accent)" />
      </div>
      <div>
        <p className="text-2xl font-bold text-(--text-primary) leading-none">
          {value}
        </p>
        <p className="text-sm text-(--text-muted) mt-1">{label}</p>
      </div>
    </div>
  );
  return to ? <Link to={to}>{content}</Link> : content;
}

export default function ProfilePage() {
  const { user, isAdmin } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { data, isLoading } = useMyOrders();
  const orders = data?.orders || [];
  const { items: wishlistItems } = useWishlist();
  const cartCount = useSelector(selectCartCount);

  const totalSpent = orders
    .filter((o) => ["processing", "shipped", "delivered"].includes(o.status))
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 3);

  const handleLogout = async () => {
    try {
      await api.logoutUser();
    } catch {
      /* logout is best-effort */
    }
    dispatch(logout());
    showSuccess("Logged out successfully");
    navigate("/");
  };

  const initials = user?.name
    ?.split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen page-enter">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Profile header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative rounded-3xl border border-(--border) bg-(--bg-card) overflow-hidden mb-8"
        >
          <div className="h-18" />
          <div className="px-6 pb-6 -mt-12">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              <div className="h-24 w-24 rounded-2xl bg-(--accent) border-4 border-(--bg-card) flex items-center justify-center text-(--on-accent) text-3xl font-bold shadow-lg">
                {initials}
              </div>
              <div className="flex-1 sm:pb-2">
                <h1 className="text-2xl font-bold text-(--text-primary)">
                  {user?.name}
                </h1>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-sm text-(--text-muted)">
                  <span className="flex items-center gap-1.5">
                    <Mail className="h-4 w-4" />
                    {user?.email}
                  </span>
                  <span className="flex items-center gap-1.5 capitalize">
                    <Shield className="h-4 w-4" />
                    {user?.role || "user"}
                  </span>
                </div>
              </div>
              <div className="flex gap-2 sm:pb-2">
                {isAdmin && (
                  <Link to="/admin">
                    <Button variant="secondary" size="sm">
                      <LayoutDashboard className="h-4 w-4" /> Admin
                    </Button>
                  </Link>
                )}
                <Button variant="danger" size="sm" onClick={handleLogout}>
                  <LogOut className="h-4 w-4" /> Logout
                </Button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatTile
            icon={Package}
            label="Total Orders"
            value={isLoading ? "—" : orders.length}
            to="/orders"
          />
          <StatTile
            icon={ShoppingCart}
            label="Cart Items"
            value={cartCount}
            to="/cart"
          />
          <StatTile
            icon={Heart}
            label="Wishlist"
            value={wishlistItems.length}
            to="/wishlist"
          />
          <StatTile
            icon={User}
            label="Total Spent"
            value={isLoading ? "—" : formatCurrency(totalSpent)}
          />
        </div>

        {/* Recent orders */}
        <div className="rounded-2xl border border-(--border) bg-(--bg-card) p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-(--text-primary)">
              Recent Orders
            </h2>
            <Link
              to="/orders"
              className="text-sm text-(--accent) hover:underline flex items-center gap-1"
            >
              View all <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="skeleton h-16 rounded-xl" />
              ))}
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="text-center py-10">
              <div className="text-5xl mb-3">📦</div>
              <p className="text-(--text-secondary) mb-4">
                You haven't placed any orders yet.
              </p>
              <Link to="/products">
                <Button size="sm">Start Shopping</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <Link
                  key={order._id}
                  to={`/orders/${order._id}`}
                  className="flex items-center justify-between gap-4 p-4 rounded-xl border border-(--border) hover:border-(--accent) transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-(--text-primary)">
                      Order #{order._id.slice(-8).toUpperCase()}
                    </p>
                    <p className="flex items-center gap-1.5 text-xs text-(--text-muted) mt-0.5">
                      <Clock className="h-3.5 w-3.5" />{" "}
                      {formatDate(order.createdAt)} · {order.items?.length} item
                      {order.items?.length !== 1 ? "s" : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <OrderStatusBadge status={order.status} />
                    <span className="font-semibold text-(--text-primary)">
                      {formatCurrency(order.totalAmount)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

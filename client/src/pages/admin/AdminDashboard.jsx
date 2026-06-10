import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  Users,
  Package,
  ShoppingBag,
  Tags,
  TrendingUp,
  IndianRupee,
  ArrowUpRight,
} from "lucide-react";
import { useAnalytics } from "@/hooks/useQueries";
import { StatCardSkeleton } from "@/components/ui/Skeleton";
import { OrderStatusBadge } from "@/components/ui/Badge";
import { formatCurrency, formatDate } from "@/utils";

const STATUS_COLORS = {
  pending: "#f59e0b",
  processing: "#3b82f6",
  shipped: "#6366f1",
  delivered: "#10b981",
  cancelled: "#ef4444",
};

const ACCENT = "#b07d1a";

function StatCard({ icon: Icon, label, value, accent, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="rounded-2xl border border-(--border) bg-(--bg-card) p-6"
    >
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm text-(--text-muted)">{label}</span>
        <div
          className="h-10 w-10 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: `${accent}1a` }}
        >
          <Icon className="h-5 w-5" style={{ color: accent }} />
        </div>
      </div>
      <p className="text-2xl font-bold text-(--text-primary)">{value}</p>
    </motion.div>
  );
}

function ChartTooltip({ active, payload, label, formatter }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-(--border) bg-(--bg-card) px-3 py-2 shadow-lg text-xs">
      <p className="font-medium text-(--text-primary) mb-0.5">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>
          {formatter ? formatter(p.value) : p.value}
        </p>
      ))}
    </div>
  );
}

export default function AdminDashboard() {
  const { data, isLoading } = useAnalytics();
  const a = data?.data;

  const revenueSeries = (a?.revenuePerDay || []).map((d) => ({
    date: d._id?.slice(5),
    revenue: d.revenue,
  }));
  const ordersSeries = (a?.ordersPerDay || []).map((d) => ({
    date: d._id?.slice(5),
    orders: d.count,
  }));
  const statusData = (a?.orderStatusBreakdown || []).map((d) => ({
    name: d._id,
    value: d.count,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-(--text-primary)">Dashboard</h1>
        <p className="text-sm text-(--text-muted) mt-1">
          Overview of your store's performance.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
        ) : (
          <>
            <StatCard
              icon={IndianRupee}
              label="Total Revenue"
              value={formatCurrency(a?.totalRevenue || 0)}
              accent="#10b981"
              delay={0}
            />
            <StatCard
              icon={ShoppingBag}
              label="Total Orders"
              value={a?.totalOrders ?? 0}
              accent="#b07d1a"
              delay={0.05}
            />
            <StatCard
              icon={Package}
              label="Products"
              value={a?.totalProducts ?? 0}
              accent="#f59e0b"
              delay={0.1}
            />
            <StatCard
              icon={Users}
              label="Customers"
              value={a?.totalUsers ?? 0}
              accent="#3b82f6"
              delay={0.15}
            />
          </>
        )}
      </div>

      {isLoading ? (
        <div className="skeleton h-80 rounded-2xl" />
      ) : (
        <>
          {/* Revenue + Orders */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-2xl border border-(--border) bg-(--bg-card) p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="font-semibold text-(--text-primary)">
                    Revenue Trend
                  </h2>
                  <p className="text-xs text-(--text-muted)">
                    Daily revenue from paid orders
                  </p>
                </div>
                <TrendingUp className="h-5 w-5 text-emerald-500" />
              </div>
              {revenueSeries.length === 0 ? (
                <EmptyChart label="No revenue data yet" />
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart
                    data={revenueSeries}
                    margin={{ left: -10, right: 8, top: 8 }}
                  >
                    <defs>
                      <linearGradient
                        id="revGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#10b981"
                          stopOpacity={0.4}
                        />
                        <stop
                          offset="100%"
                          stopColor="#10b981"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--border)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="date"
                      stroke="var(--text-muted)"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="var(--text-muted)"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      width={48}
                    />
                    <Tooltip
                      content={<ChartTooltip formatter={formatCurrency} />}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#10b981"
                      strokeWidth={2.5}
                      fill="url(#revGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Status pie */}
            <div className="rounded-2xl border border-(--border) bg-(--bg-card) p-6">
              <h2 className="font-semibold text-(--text-primary) mb-1">
                Order Status
              </h2>
              <p className="text-xs text-(--text-muted) mb-4">
                Breakdown by stage
              </p>
              {statusData.length === 0 ? (
                <EmptyChart label="No orders yet" />
              ) : (
                <>
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                      <Pie
                        data={statusData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={48}
                        outerRadius={72}
                        paddingAngle={3}
                      >
                        {statusData.map((entry) => (
                          <Cell
                            key={entry.name}
                            fill={STATUS_COLORS[entry.name] || ACCENT}
                          />
                        ))}
                      </Pie>
                      <Tooltip content={<ChartTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-1.5 mt-4">
                    {statusData.map((s) => (
                      <div
                        key={s.name}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="flex items-center gap-2 capitalize text-(--text-secondary)">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{
                              backgroundColor: STATUS_COLORS[s.name] || ACCENT,
                            }}
                          />
                          {s.name}
                        </span>
                        <span className="font-medium text-(--text-primary)">
                          {s.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Orders bar + recent */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-2xl border border-(--border) bg-(--bg-card) p-6">
              <h2 className="font-semibold text-(--text-primary) mb-6">
                Orders Over Time
              </h2>
              {ordersSeries.length === 0 ? (
                <EmptyChart label="No order data yet" />
              ) : (
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart
                    data={ordersSeries}
                    margin={{ left: -10, right: 8, top: 8 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--border)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="date"
                      stroke="var(--text-muted)"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="var(--text-muted)"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      width={32}
                      allowDecimals={false}
                    />
                    <Tooltip
                      content={<ChartTooltip />}
                      cursor={{ fill: "var(--bg-secondary)" }}
                    />
                    <Bar
                      dataKey="orders"
                      fill={ACCENT}
                      radius={[6, 6, 0, 0]}
                      maxBarSize={42}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Recent orders */}
            <div className="rounded-2xl border border-(--border) bg-(--bg-card) p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-(--text-primary)">
                  Recent Orders
                </h2>
                <Link
                  to="/admin/orders"
                  className="text-xs text-(--accent) hover:underline flex items-center gap-0.5"
                >
                  All <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
              {(a?.recentOrders || []).length === 0 ? (
                <p className="text-sm text-(--text-muted) py-8 text-center">
                  No orders yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {a.recentOrders.map((order) => (
                    <div
                      key={order._id}
                      className="flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-(--text-primary) truncate">
                          {order.user?.name || "Guest"}
                        </p>
                        <p className="text-xs text-(--text-muted)">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-semibold text-(--text-primary)">
                          {formatCurrency(order.totalAmount)}
                        </p>
                        <OrderStatusBadge status={order.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function EmptyChart({ label }) {
  return (
    <div className="flex flex-col items-center justify-center h-48 text-(--text-muted)">
      <Tags className="h-8 w-8 mb-2 opacity-40" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

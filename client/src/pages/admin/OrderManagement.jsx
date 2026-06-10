import { useState, useMemo } from "react";
import { useMutation } from "@tanstack/react-query";
import { Eye, MapPin, Search } from "lucide-react";
import { useAllOrders } from "@/hooks/useQueries";
import { queryClient } from "@/providers/QueryProvider";
import { Modal } from "@/components/ui/Modal";
import { SelectMenu } from "@/components/ui/SelectMenu";
import { OrderStatusBadge } from "@/components/ui/Badge";
import { DataTable } from "@/components/ui/DataTable";
import { formatCurrency, formatDate, getErrorMessage, cn } from "@/utils";
import * as api from "@/api/services";
import { showSuccess, showError } from '@/lib/toast'

const STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"];

function StatusSelect({ order }) {
  const mutation = useMutation({
    mutationFn: (status) => api.updateOrderStatus(order._id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-orders"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
      showSuccess("Order status updated");
    },
    onError: (err) => showError(getErrorMessage(err)),
  });

  return (
    <div className="w-36" onClick={(e) => e.stopPropagation()}>
      <SelectMenu
        size="sm"
        ariaLabel="Order status"
        value={order.status}
        disabled={mutation.isPending}
        onChange={(val) => mutation.mutate(val)}
        options={STATUSES.map((s) => ({
          value: s,
          label: s.charAt(0).toUpperCase() + s.slice(1),
        }))}
      />
    </div>
  );
}

function OrderDetailModal({ order, onClose }) {
  if (!order) return null;
  return (
    <Modal
      open={!!order}
      onClose={onClose}
      title={`Order #${order._id.slice(-8).toUpperCase()}`}
      size="lg"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-(--text-muted)">
              Placed on {formatDate(order.createdAt)}
            </p>
            <p className="text-sm text-(--text-secondary) mt-0.5">
              Customer:{" "}
              <span className="font-medium text-(--text-primary)">
                {order.user?.name || "Guest"}
              </span>
            </p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        {/* Items */}
        <div className="rounded-xl border border-(--border) divide-y divide-(--border)">
          {order.items?.map((item, idx) => (
            <div
              key={item._id || idx}
              className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
            >
              <span className="text-(--text-secondary)">
                Item {idx + 1}{" "}
                <span className="text-(--text-muted)">× {item.quantity}</span>
              </span>
              <span className="font-medium text-(--text-primary)">
                {formatCurrency(item.price * item.quantity)}
              </span>
            </div>
          ))}
          <div className="flex items-center justify-between px-4 py-3 bg-(--bg-secondary)">
            <span className="font-semibold text-(--text-primary)">Total</span>
            <span className="font-bold text-(--text-primary)">
              {formatCurrency(order.totalAmount)}
            </span>
          </div>
        </div>

        {/* Address */}
        {order.address && (
          <div className="rounded-xl border border-(--border) p-4">
            <div className="flex items-center gap-2 mb-2">
              <MapPin className="h-4 w-4 text-(--accent)" />
              <span className="font-medium text-(--text-primary) text-sm">
                Delivery Address
              </span>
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
              <p className="mt-1">📞 {order.address.recipentPhone}</p>
            </div>
          </div>
        )}

        {order.paymentId && (
          <p className="text-xs text-(--text-muted)">
            Payment reference: {order.paymentId}
          </p>
        )}
      </div>
    </Modal>
  );
}

export default function OrderManagement() {
  const { data, isLoading } = useAllOrders();
  const orders = useMemo(() => data?.orders || [], [data]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [detail, setDetail] = useState(null);

  const filtered = useMemo(() => {
    return orders
      .filter((o) => statusFilter === "all" || o.status === statusFilter)
      .filter((o) => {
        if (!search.trim()) return true;
        const q = search.trim().toLowerCase();
        return (
          o._id.toLowerCase().includes(q) ||
          o.user?.name?.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [orders, statusFilter, search]);

  const columns = [
    {
      name: "Order",
      cell: (o) => (
        <span className="font-medium text-(--text-primary)">
          #{o._id.slice(-8).toUpperCase()}
        </span>
      ),
      grow: 1,
    },
    {
      name: "Customer",
      cell: (o) => (
        <span className="text-(--text-secondary)">
          {o.user?.name || "Guest"}
        </span>
      ),
      grow: 1,
    },
    {
      name: "Date",
      cell: (o) => (
        <span className="text-(--text-muted)">{formatDate(o.createdAt)}</span>
      ),
      grow: 1,
    },
    { name: "Items", cell: (o) => o.items?.length || 0, width: "80px" },
    {
      name: "Total",
      cell: (o) => (
        <span className="font-medium text-(--text-primary)">
          {formatCurrency(o.totalAmount)}
        </span>
      ),
      width: "120px",
    },
    { name: "Status", cell: (o) => <StatusSelect order={o} />, width: "170px" },
    {
      name: "",
      right: true,
      width: "64px",
      cell: (o) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setDetail(o);
          }}
          aria-label="View order"
          className="p-2 rounded-lg text-(--text-muted) hover:text-(--accent) hover:bg-(--accent-subtle) transition-colors cursor-pointer"
        >
          <Eye className="h-4 w-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-(--text-primary)">Orders</h1>
        <p className="text-sm text-(--text-muted) mt-1">
          {orders.length} total orders.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-(--text-muted)" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order ID or customer..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-(--border) bg-(--bg-card) text-(--text-primary) placeholder:text-(--text-muted) focus:outline-none focus:ring-2 focus:ring-(--accent) text-sm"
          />
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {["all", ...STATUSES].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-colors cursor-pointer",
                statusFilter === s
                  ? "bg-(--accent) text-(--on-accent)"
                  : "border border-(--border-strong) text-(--text-secondary) hover:bg-(--bg-secondary)",
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        keyField="_id"
        progressPending={isLoading}
        pagination
        paginationPerPage={10}
        paginationRowsPerPageOptions={[10, 25, 50, 100]}
        onRowClicked={(order) => setDetail(order)}
        noDataComponent="No orders found."
      />

      <OrderDetailModal order={detail} onClose={() => setDetail(null)} />
    </div>
  );
}

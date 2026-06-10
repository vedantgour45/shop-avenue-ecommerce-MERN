import { cn, ORDER_STATUS_CONFIG } from "@/utils";

export function Badge({ children, className, variant = "default" }) {
  const variants = {
    default: "bg-(--accent-subtle) text-(--accent)",
    success:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400",
    warning:
      "bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400",
    error: "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400",
    info: "bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400",
    muted: "bg-(--bg-secondary) text-(--text-muted)",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium",
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function OrderStatusBadge({ status }) {
  const config = ORDER_STATUS_CONFIG[status] || ORDER_STATUS_CONFIG.pending;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium",
        config.bg,
        config.color,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", config.dot)} />
      {config.label}
    </span>
  );
}

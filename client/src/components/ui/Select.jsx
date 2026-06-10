import { cn } from "@/utils";
import { forwardRef } from "react";

const Select = forwardRef(
  ({ className, label, error, children, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label className="text-sm font-medium text-(--text-primary)">
            {label}
          </label>
        )}
        <select
          ref={ref}
          className={cn(
            "w-full h-11 rounded-lg border border-(--border-strong) bg-(--bg-card) text-(--text-primary)",
            "px-4 text-sm",
            "focus:outline-none focus:border-(--text-primary) focus:ring-1 focus:ring-(--text-primary)",
            "transition-colors duration-150 cursor-pointer",
            error && "border-[#dc2626]",
            className,
          )}
          {...props}
        >
          {children}
        </select>
        {error && <p className="text-xs text-red-500">{error}</p>}
      </div>
    );
  },
);

Select.displayName = "Select";
export { Select };

export function Textarea({ className, label, error, ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-sm font-medium text-(--text-primary)">
          {label}
        </label>
      )}
      <textarea
        className={cn(
          "w-full rounded-lg border border-(--border-strong) bg-(--bg-card) text-(--text-primary)",
          "px-4 py-3 text-sm placeholder:text-(--text-muted) resize-none",
          "focus:outline-none focus:border-(--text-primary) focus:ring-1 focus:ring-(--text-primary)",
          "transition-colors duration-150",
          error && "border-[#dc2626]",
          className,
        )}
        {...props}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

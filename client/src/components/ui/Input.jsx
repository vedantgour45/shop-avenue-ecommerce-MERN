import { forwardRef } from "react";
import { cn } from "@/utils";

const Input = forwardRef(
  ({ className, label, error, icon: Icon, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label className="text-sm font-medium text-(--text-primary)">
            {label}
          </label>
        )}
        <div className="relative">
          {Icon && (
            <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-(--text-muted)" />
          )}
          <input
            ref={ref}
            className={cn(
              "w-full h-11 rounded-lg border border-(--border-strong) bg-(--bg-card) text-(--text-primary)",
              "px-4 text-sm placeholder:text-(--text-muted)",
              "focus:outline-none focus:border-(--text-primary) focus:ring-1 focus:ring-(--text-primary)",
              "transition-colors duration-150",
              Icon && "pl-10",
              error &&
                "border-[#dc2626] focus:border-[#dc2626] focus:ring-[#dc2626]",
              className,
            )}
            {...props}
          />
        </div>
        {error && <p className="text-xs text-red-500 mt-0.5">{error}</p>}
      </div>
    );
  },
);

Input.displayName = "Input";
export { Input };

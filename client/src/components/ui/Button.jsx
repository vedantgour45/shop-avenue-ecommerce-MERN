import { forwardRef } from "react";
import { cn } from "@/utils";
import { cva } from "class-variance-authority";

// Editorial-luxury: gold-gradient pill primary with a soft glow, hairline secondary.
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 font-medium rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--accent)] disabled:opacity-50 disabled:pointer-events-none select-none whitespace-nowrap",
  {
    variants: {
      variant: {
        primary:
          "bg-gradient-to-r from-[#d9ad5e] via-[#c8973c] to-[#a87519] text-white shadow-[0_8px_22px_-8px_rgba(176,125,26,0.55)] hover:shadow-[0_12px_28px_-8px_rgba(176,125,26,0.7)] hover:brightness-[1.04] active:brightness-95",
        secondary:
          "bg-(--bg-card) text-(--text-primary) border border-(--border-strong) hover:border-(--accent) hover:text-(--accent)",
        ghost:
          "text-(--text-secondary) hover:bg-(--bg-secondary) hover:text-(--text-primary)",
        outline:
          "border border-[var(--text-primary)] text-(--text-primary) hover:bg-(--bg-secondary)",
        dark: "bg-[var(--cta)] text-[var(--on-cta)] hover:bg-[var(--cta-hover)]",
        danger: "bg-[#dc2626] text-white hover:bg-[#b91c1c]",
        link: "text-(--accent) hover:text-[var(--accent-hover)] hover:underline underline-offset-4 px-0 h-auto",
      },
      size: {
        sm: "text-xs px-3 py-1.5 h-8",
        md: "text-sm px-[18px] py-2.5 h-10",
        lg: "text-sm px-6 py-3 h-12",
        xl: "text-base px-7 py-3.5 h-[52px]",
        icon: "h-10 w-10 p-0",
        "icon-sm": "h-8 w-8 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

const Button = forwardRef(
  ({ className, variant, size, loading, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        disabled={loading || props.disabled}
        {...props}
      >
        {loading && (
          <span className="h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin shrink-0" />
        )}
        {children}
      </button>
    );
  },
);

Button.displayName = "Button";
// eslint-disable-next-line react-refresh/only-export-components
export { Button, buttonVariants };

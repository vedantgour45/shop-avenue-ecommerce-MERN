import { cn } from "@/utils";

export function Card({ className, children, ...props }) {
  return (
    <div
      className={cn(
        "rounded-xl border border-(--border-strong) bg-(--bg-card)",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className, children }) {
  return <div className={cn("p-6 pb-4", className)}>{children}</div>;
}

export function CardTitle({ className, children }) {
  return (
    <h3
      className={cn(
        "text-lg font-semibold text-(--text-primary)",
        className,
      )}
    >
      {children}
    </h3>
  );
}

export function CardContent({ className, children }) {
  return <div className={cn("p-6 pt-0", className)}>{children}</div>;
}

export function CardFooter({ className, children }) {
  return (
    <div className={cn("p-6 pt-4 border-t border-(--border)", className)}>
      {children}
    </div>
  );
}

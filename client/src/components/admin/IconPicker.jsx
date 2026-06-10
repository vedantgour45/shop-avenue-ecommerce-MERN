import { useState, useMemo } from "react";
import { Search } from "lucide-react";
import { CATEGORY_ICONS } from "@/lib/categoryIcons";
import { cn } from "@/utils";

/**
 * Searchable icon picker (lucide). Stores/returns the kebab icon name.
 */
export function IconPicker({ value, onChange }) {
  const [q, setQ] = useState("");

  const results = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return CATEGORY_ICONS;
    return CATEGORY_ICONS.filter(
      (i) =>
        i.value.includes(query) ||
        i.label.includes(query) ||
        i.keywords.includes(query),
    );
  }, [q]);

  return (
    <div>
      <div className="relative mb-3">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-(--text-muted)" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search icons — e.g. shirt, laptop, gem, coffee…"
          className="w-full pl-10 pr-4 h-10 rounded-lg border border-(--border-strong) bg-(--bg-card) text-(--text-primary) placeholder:text-(--text-muted) focus:outline-none focus:border-(--accent) focus:ring-1 focus:ring-(--accent) text-sm"
        />
      </div>

      <div className="grid grid-cols-6 sm:grid-cols-8 gap-2 max-h-56 overflow-y-auto p-1 rounded-lg border border-(--border) bg-(--bg-secondary)">
        {results.map(({ value: v, Icon, label }) => (
          <button
            type="button"
            key={v}
            onClick={() => onChange(v)}
            title={label}
            aria-label={label}
            aria-pressed={value === v}
            className={cn(
              "aspect-square rounded-lg flex items-center justify-center border transition-colors cursor-pointer",
              value === v
                ? "border-(--accent) bg-(--accent-subtle) text-(--accent)"
                : "border-transparent bg-(--bg-card) text-(--text-secondary) hover:border-(--accent) hover:text-(--accent)",
            )}
          >
            <Icon className="h-5 w-5" />
          </button>
        ))}
        {results.length === 0 && (
          <p className="col-span-6 sm:col-span-8 text-sm text-(--text-muted) py-8 text-center">
            No icons match “{q}”.
          </p>
        )}
      </div>
    </div>
  );
}

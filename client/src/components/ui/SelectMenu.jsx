import ReactSelect from "react-select";
import { cn } from "@/utils";

/*
  Shared dropdown built on react-select with one consistent style across the app.
  Colors come from CSS variables so it adapts to light/dark automatically.
  Menus are portaled to <body> so they escape table/modal overflow clipping.
*/
const buildStyles = (size) => ({
  control: (base, state) => ({
    ...base,
    minHeight: size === "sm" ? 38 : 44,
    backgroundColor: "var(--bg-card)",
    borderColor: state.isFocused
      ? "var(--text-primary)"
      : "var(--border-strong)",
    borderRadius: 8,
    boxShadow: state.isFocused ? "0 0 0 1px var(--text-primary)" : "none",
    cursor: "pointer",
    fontSize: 14,
    transition: "border-color 0.15s ease, box-shadow 0.15s ease",
    "&:hover": {
      borderColor: state.isFocused
        ? "var(--text-primary)"
        : "var(--border-strong)",
    },
  }),
  valueContainer: (base) => ({
    ...base,
    padding: size === "sm" ? "0 10px" : "0 14px",
  }),
  singleValue: (base) => ({ ...base, color: "var(--text-primary)" }),
  input: (base) => ({ ...base, color: "var(--text-primary)" }),
  placeholder: (base) => ({ ...base, color: "var(--text-muted)" }),
  indicatorSeparator: () => ({ display: "none" }),
  dropdownIndicator: (base, state) => ({
    ...base,
    color: state.isFocused ? "var(--text-secondary)" : "var(--text-muted)",
    padding: size === "sm" ? 6 : 8,
    cursor: "pointer",
    "&:hover": { color: "var(--text-secondary)" },
  }),
  clearIndicator: (base) => ({
    ...base,
    color: "var(--text-muted)",
    cursor: "pointer",
  }),
  menu: (base) => ({
    ...base,
    backgroundColor: "var(--bg-card)",
    border: "1px solid var(--border-strong)",
    borderRadius: 10,
    boxShadow: "var(--shadow-soft)",
    overflow: "hidden",
    marginTop: 6,
  }),
  menuPortal: (base) => ({ ...base, zIndex: 9999 }),
  menuList: (base) => ({ ...base, padding: 4 }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected
      ? "var(--accent-subtle)"
      : state.isFocused
        ? "var(--bg-secondary)"
        : "transparent",
    color: state.isSelected ? "var(--accent)" : "var(--text-primary)",
    fontWeight: state.isSelected ? 500 : 400,
    borderRadius: 6,
    cursor: "pointer",
    fontSize: 14,
    ":active": { backgroundColor: "var(--bg-secondary)" },
  }),
});

export function SelectMenu({
  label,
  error,
  options = [],
  value,
  onChange,
  placeholder = "Select...",
  size = "md",
  isSearchable = false,
  className,
  ariaLabel,
  disabled = false,
}) {
  const selected = options.find((o) => o.value === value) ?? null;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <label className="text-sm font-medium text-(--text-primary)">
          {label}
        </label>
      )}
      <ReactSelect
        aria-label={ariaLabel || label}
        options={options}
        value={selected}
        onChange={(opt) => onChange(opt ? opt.value : "")}
        placeholder={placeholder}
        isSearchable={isSearchable}
        isDisabled={disabled}
        styles={buildStyles(size)}
        menuPortalTarget={
          typeof document !== "undefined" ? document.body : undefined
        }
        menuPosition="fixed"
        classNamePrefix="sa-select"
      />
      {error && <p className="text-xs text-[#dc2626]">{error}</p>}
    </div>
  );
}

import ReactPaginateModule from "react-paginate";
const ReactPaginate = ReactPaginateModule.default || ReactPaginateModule;
import { ChevronLeft, ChevronRight } from "lucide-react";
import Select from "react-select";

/*
  Shared pagination control built on react-paginate, themed to match the app.
  Includes a row limit dropdown and showing text.
*/
export function Paginate({
  pageCount,
  page,
  onPageChange,
  limit,
  onLimitChange,
  totalRecords,
  className = "",
}) {
  if (!pageCount || pageCount <= 1 && (!totalRecords || totalRecords <= limit)) return null;

  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, totalRecords);

  const limitOptions = [
    { value: 10, label: "10" },
    { value: 25, label: "25" },
    { value: 50, label: "50" },
    { value: 100, label: "100" },
  ];

  const customSelectStyles = {
    control: (base) => ({
      ...base,
      minHeight: "36px",
      borderRadius: "0.5rem",
      backgroundColor: "var(--bg-card)",
      borderColor: "var(--border-strong)",
      boxShadow: "none",
      "&:hover": { borderColor: "var(--accent)" },
      cursor: "pointer",
    }),
    singleValue: (base) => ({ ...base, color: "var(--text-primary)" }),
    menu: (base) => ({
      ...base,
      backgroundColor: "var(--bg-card)",
      border: "1px solid var(--border-strong)",
      zIndex: 50,
    }),
    option: (base, { isFocused, isSelected }) => ({
      ...base,
      backgroundColor: isSelected
        ? "var(--accent)"
        : isFocused
          ? "var(--bg-secondary)"
          : "transparent",
      color: isSelected ? "var(--on-accent)" : "var(--text-primary)",
      cursor: "pointer",
      "&:active": { backgroundColor: "var(--accent)" },
    }),
    indicatorSeparator: () => ({ display: "none" }),
    dropdownIndicator: (base) => ({ ...base, padding: "4px" }),
  };

  return (
    <div
      className={`flex flex-col md:flex-row items-center justify-between gap-4 py-4 w-full ${className}`}
    >
      <div className="flex items-center gap-2">
        {/* Left: Rows per page */}
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-(--text-secondary)">
            Rows per page
          </span>
          {onLimitChange && (
            <div className="w-20">
              <Select
                options={limitOptions}
                value={
                  limitOptions.find((o) => o.value === limit) || limitOptions[0]
                }
                onChange={(opt) => onLimitChange(opt.value)}
                styles={customSelectStyles}
                isSearchable={false}
                menuPlacement="auto"
              />
            </div>
          )}
        </div>

        {/* Center: Showing info */}
        <div className="text-sm font-medium text-(--text-secondary)">
          {totalRecords > 0 ? (
            <span>
              Showing {startItem}-{endItem} items of {totalRecords}
            </span>
          ) : (
            <span>Showing 0 items</span>
          )}
        </div>
      </div>

      {/* Right: Pagination controls */}
      <div className="flex justify-end">
        {pageCount > 1 ? (
          <ReactPaginate
            forcePage={Math.min(page, pageCount) - 1}
            pageCount={pageCount}
            onPageChange={({ selected }) => onPageChange(selected + 1)}
            marginPagesDisplayed={1}
            pageRangeDisplayed={2}
            previousLabel={<ChevronLeft className="h-4 w-4" />}
            nextLabel={<ChevronRight className="h-4 w-4" />}
            breakLabel="…"
            containerClassName="flex items-center justify-center gap-1.5"
            pageLinkClassName="h-9 min-w-9 px-2.5 inline-flex items-center justify-center rounded-full text-sm text-(--text-secondary) hover:bg-(--bg-secondary) cursor-pointer transition-colors"
            activeLinkClassName="!bg-(--accent) !text-(--on-accent) font-semibold"
            previousLinkClassName="h-9 w-9 inline-flex items-center justify-center rounded-full border border-(--border-strong) text-(--text-secondary) hover:text-(--accent) hover:border-(--accent) cursor-pointer transition-colors"
            nextLinkClassName="h-9 w-9 inline-flex items-center justify-center rounded-full border border-(--border-strong) text-(--text-secondary) hover:text-(--accent) hover:border-(--accent) cursor-pointer transition-colors"
            breakClassName="text-(--text-muted) px-1 select-none"
            disabledLinkClassName="opacity-40 !cursor-not-allowed hover:!bg-transparent"
            renderOnZeroPageCount={null}
          />
        ) : (
          <div className="h-9"></div> /* Placeholder to keep layout balanced if 1 page */
        )}
      </div>
    </div>
  );
}

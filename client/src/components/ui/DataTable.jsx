import ReactDataTable from "react-data-table-component";
import { Paginate } from "@/components/ui/Paginate";

/*
  App-themed wrapper around react-data-table-component.
  Uses the shared react-paginate control as RDT's pagination component, so the
  pager looks identical to the storefront one. Colors come from CSS variables,
  so it adapts to light/dark automatically.
*/

const customStyles = {
  table: { style: { backgroundColor: "transparent" } },
  tableWrapper: { style: { display: "table", width: "100%" } },
  responsiveWrapper: { style: { borderRadius: 0 } },
  head: { style: { color: "var(--text-muted)" } },
  headRow: {
    style: {
      backgroundColor: "var(--bg-secondary)",
      borderBottomColor: "var(--border)",
      minHeight: "46px",
    },
  },
  headCells: {
    style: {
      color: "var(--text-muted)",
      fontSize: "12px",
      fontWeight: 600,
      letterSpacing: "0.01em",
    },
  },
  rows: {
    style: {
      backgroundColor: "var(--bg-card)",
      color: "var(--text-primary)",
      minHeight: "64px",
      borderBottomColor: "var(--border)",
      fontSize: "14px",
    },
    highlightOnHoverStyle: {
      backgroundColor: "var(--bg-secondary)",
      borderBottomColor: "var(--border)",
      outline: "none",
    },
  },
  cells: {
    style: {
      color: "var(--text-primary)",
      fontSize: "14px",
      paddingTop: "8px",
      paddingBottom: "8px",
    },
  },
  noData: {
    style: {
      backgroundColor: "transparent",
      color: "var(--text-muted)",
      padding: "48px",
    },
  },
  progress: {
    style: { backgroundColor: "transparent", color: "var(--text-muted)" },
  },
};

// RDT calls this with { rowsPerPage, rowCount, onChangePage, currentPage }.
function TablePaginator({ rowsPerPage, rowCount, onChangePage, onChangeRowsPerPage, currentPage }) {
  const pageCount = Math.ceil(rowCount / rowsPerPage);
  return (
    <div className="px-6 border-t border-(--border)">
      <Paginate
        pageCount={pageCount}
        page={currentPage}
        onPageChange={(p) => onChangePage(p, rowCount)}
        limit={rowsPerPage}
        onLimitChange={(l) => onChangeRowsPerPage(l, currentPage)}
        totalRecords={rowCount}
      />
    </div>
  );
}

export function DataTable({ className = "", ...props }) {
  return (
    <div
      className={`rounded-2xl border border-(--border-strong) bg-(--bg-card) overflow-hidden ${className}`}
    >
      <ReactDataTable
        customStyles={customStyles}
        highlightOnHover
        pointerOnHover={!!props.onRowClicked}
        persistTableHead
        paginationComponent={TablePaginator}
        {...props}
      />
    </div>
  );
}

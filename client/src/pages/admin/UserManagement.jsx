import { useState } from "react";
import { Search, CheckCircle2, XCircle, Shield } from "lucide-react";
import { useUsers } from "@/hooks/useQueries";
import { Badge } from "@/components/ui/Badge";
import { DataTable } from "@/components/ui/DataTable";
import { formatDate } from "@/utils";

const initials = (name) =>
  name
    ?.split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export default function UserManagement() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(10);

  const { data, isLoading } = useUsers({
    page,
    search,
    limit,
    sortBy: "createdAt",
    sortOrder: "desc",
  });
  const users = data?.data || [];
  const pagination = data?.pagination || {};

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput.trim());
    setPage(1);
  };

  const columns = [
    {
      name: "User",
      grow: 2,
      cell: (u) => (
        <div className="flex items-center gap-3 py-1">
          <div className="h-9 w-9 rounded-full bg-(--accent) flex items-center justify-center text-(--on-accent) text-xs font-bold shrink-0">
            {initials(u.name)}
          </div>
          <div className="min-w-0">
            <p className="font-medium text-(--text-primary) truncate">
              {u.name}
            </p>
            <p className="text-xs text-(--text-muted) truncate">{u.email}</p>
          </div>
        </div>
      ),
    },
    {
      name: "Role",
      cell: (u) =>
        u.role === "admin" ? (
          <Badge variant="info">
            <Shield className="h-3 w-3" /> Admin
          </Badge>
        ) : (
          <Badge variant="muted">User</Badge>
        ),
    },
    {
      name: "Verified",
      cell: (u) =>
        u.verified ? (
          <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 text-xs font-medium">
            <CheckCircle2 className="h-4 w-4" /> Verified
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-(--text-muted) text-xs font-medium">
            <XCircle className="h-4 w-4" /> Pending
          </span>
        ),
    },
    {
      name: "Joined",
      cell: (u) => (
        <span className="text-(--text-muted)">{formatDate(u.createdAt)}</span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-(--text-primary)">Customers</h1>
        <p className="text-sm text-(--text-muted) mt-1">
          {pagination.totalRecords ?? 0} registered users.
        </p>
      </div>

      <form onSubmit={handleSearch} className="max-w-sm">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-(--text-muted)" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full pl-10 pr-4 py-2.5 rounded-full border border-(--border-strong) bg-(--bg-card) text-(--text-primary) placeholder:text-(--text-muted) focus:outline-none focus:ring-1 focus:ring-(--accent) focus:border-(--accent) text-sm"
          />
        </div>
      </form>

      <DataTable
        columns={columns}
        data={users}
        keyField="_id"
        progressPending={isLoading}
        pagination
        paginationServer
        paginationTotalRows={pagination.totalRecords || 0}
        paginationPerPage={limit}
        onChangeRowsPerPage={(newLimit) => {
          setLimit(newLimit);
          setPage(1);
        }}
        paginationDefaultPage={page}
        onChangePage={(p) => setPage(p)}
        noDataComponent="No users found."
      />
    </div>
  );
}

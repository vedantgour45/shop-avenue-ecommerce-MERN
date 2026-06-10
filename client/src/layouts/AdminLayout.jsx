import { useState } from "react";
import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingBag,
  Users,
  ShoppingCart,
  Menu,
  LogOut,
  Sun,
  Moon,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/providers/ThemeProvider";
import { logout } from "@/store/slices/authSlice";
import { cn } from "@/utils";
import { Logo, LogoMark } from "@/components/ui/Logo";
import { Toaster } from "react-hot-toast";
import { showSuccess } from "@/lib/toast";
import { TOAST_OPTIONS } from "@/lib/toast";
import * as api from "@/api/services";

const navItems = [
  { to: "/admin", icon: LayoutDashboard, label: "Dashboard", end: true },
  { to: "/admin/products", icon: Package, label: "Products" },
  { to: "/admin/categories", icon: Tags, label: "Categories" },
  { to: "/admin/orders", icon: ShoppingBag, label: "Orders" },
  { to: "/admin/users", icon: Users, label: "Users" },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.logoutUser();
    } catch {
      /* logout is best-effort */
    }
    dispatch(logout());
    showSuccess("Logged out");
    navigate("/");
  };

  return (
    <div className="flex h-screen overflow-hidden bg-(--bg-primary)">
      {/* Sidebar */}
      <motion.aside
        animate={{ width: sidebarOpen ? 240 : 64 }}
        transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
        className="shrink-0 flex flex-col border-r border-(--border) bg-(--bg-card) overflow-hidden"
      >
        {/* Logo */}
        <div className="flex items-center gap-2 px-4 h-16 border-b border-(--border) shrink-0">
          <Link to="/admin" className="shrink-0 flex items-center gap-2">
            {!sidebarOpen && <LogoMark className="h-8 w-8" />}
            <AnimatePresence>
              {sidebarOpen && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="flex flex-col"
                >
                  <Logo className="h-8" />
                  <span className="text-xs font-bold tracking-wider uppercase text-right  -mt-0.5">
                    Admin Panel
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 overflow-y-auto overflow-x-hidden">
          <div className="space-y-1 px-2">
            {navItems.map(({ to, icon: Icon, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors group",
                    isActive
                      ? "bg-(--accent) text-(--on-accent) shadow-sm"
                      : "text-(--text-secondary) hover:bg-(--bg-secondary) hover:text-(--text-primary)",
                  )
                }
              >
                <Icon className="h-5 w-5 shrink-0" />
                <AnimatePresence>
                  {sidebarOpen && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-sm font-medium truncate"
                    >
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </NavLink>
            ))}
          </div>
        </nav>

        {/* Bottom */}
        <div className="border-t border-(--border) p-3 space-y-2">
          <Link
            to="/"
            className="flex items-center gap-3 px-3 py-2 rounded-xl text-(--text-secondary) hover:bg-(--bg-secondary) transition-colors"
          >
            <ShoppingCart className="h-5 w-5 shrink-0" />
            {sidebarOpen && (
              <span className="text-sm font-medium">View Store</span>
            )}
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
          >
            <LogOut className="h-5 w-5 shrink-0" />
            {sidebarOpen && <span className="text-sm font-medium">Logout</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-16 shrink-0 border-b border-(--border) bg-(--bg-card) flex items-center justify-between px-6">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-xl text-(--text-secondary) hover:bg-(--bg-secondary) transition-colors"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-(--text-secondary) hover:bg-(--bg-secondary) transition-colors"
            >
              {theme === "dark" ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </button>
            <div className="flex items-center gap-2 pl-2 border-l border-(--border)">
              <div className="h-8 w-8 rounded-full bg-(--accent) flex items-center justify-center text-(--on-accent) text-sm font-bold">
                {user?.name?.charAt(0)?.toUpperCase()}
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-medium text-(--text-primary) leading-none">
                  {user?.name}
                </p>
                <p className="text-xs text-(--text-muted)">Administrator</p>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>

      <Toaster {...TOAST_OPTIONS} />
    </div>
  );
}

import { useState, useEffect } from "react";
import { Link, Outlet } from "react-router-dom";
import { ArrowLeft, Menu, X } from "lucide-react";
import AdminSidebar from "../admin/AdminSidebar";

export default function AdminLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  const closeDrawer = () => setDrawerOpen(false);

  return (
    <div className="min-h-screen bg-linkedin-bg overflow-x-hidden">
      <header className="fixed top-0 left-0 right-0 h-14 glass-nav border-b border-linkedin-border z-40">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 h-full flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <button
              type="button"
              aria-label="Open admin menu"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-linkedin-muted hover:text-linkedin-text hover:bg-cream-highlight"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link
              to="/"
              className="flex items-center gap-1.5 text-sm text-linkedin-muted hover:text-linkedin-text transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Back to app</span>
            </Link>
            <span className="text-linkedin-border hidden sm:inline">|</span>
            <h1 className="text-base font-semibold text-linkedin-text truncate">
              Admin Panel
            </h1>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-black/60"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="absolute left-0 top-0 bottom-0 w-[min(18rem,85vw)] bg-cream-card border-r border-linkedin-border shadow-2xl p-3 overflow-y-auto">
            <div className="flex items-center justify-between mb-3 px-1">
              <span className="text-sm font-semibold text-linkedin-text">Menu</span>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setDrawerOpen(false)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-linkedin-muted hover:text-linkedin-text"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <AdminSidebar onNavigate={closeDrawer} />
          </aside>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-3 sm:px-4 pt-20 pb-8 flex gap-6">
        <div className="hidden lg:block">
          <AdminSidebar />
        </div>
        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

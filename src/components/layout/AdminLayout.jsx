import { Link } from "react-router-dom";
import { Outlet } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import AdminSidebar from "../admin/AdminSidebar";

export default function AdminLayout() {
  return (
    <div className="min-h-screen bg-linkedin-bg">
      <header className="fixed top-0 left-0 right-0 h-14 glass-nav border-b border-linkedin-border z-40">
        <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="flex items-center gap-1.5 text-sm text-linkedin-muted hover:text-linkedin-text transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to app
            </Link>
            <span className="text-linkedin-border">|</span>
            <h1 className="text-base font-semibold text-linkedin-text">
              Admin Panel
            </h1>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 pt-20 pb-8 flex gap-6">
        <AdminSidebar />
        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

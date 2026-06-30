import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  FileText,
  Briefcase,
  MessageSquare,
  Bell,
  Newspaper,
  TrendingUp,
  Link2,
  ClipboardList,
} from "lucide-react";
import * as adminApi from "../../api/admin.api";

const statCards = [
  { key: "users", label: "Users", icon: Users, path: "/admin/users" },
  { key: "posts", label: "Posts", icon: FileText, path: "/admin/posts" },
  { key: "jobs", label: "Jobs", icon: Briefcase, path: "/admin/jobs" },
  { key: "messages", label: "Messages", icon: MessageSquare, path: "/admin/messages" },
  { key: "notifications", label: "Notifications", icon: Bell, path: "/admin/notifications" },
  { key: "news", label: "News", icon: Newspaper, path: "/admin/news" },
  { key: "trending", label: "Trending", icon: TrendingUp, path: "/admin/trending" },
  { key: "connections", label: "Connections", icon: Link2, path: "/admin/connections" },
  { key: "applications", label: "Applications", icon: ClipboardList, path: "/admin/applications" },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi
      .getStats()
      .then((res) => setStats(res.data.stats))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="text-linkedin-muted text-sm">Loading dashboard...</p>;
  }

  return (
    <div>
      <h2 className="text-xl font-semibold mb-1">Dashboard</h2>
      <p className="text-sm text-linkedin-muted mb-6">
        Overview of platform data and quick links to manage resources.
      </p>

      {error && <p className="text-sm text-red-400 mb-4">{error}</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map(({ key, label, icon: Icon, path }) => (
          <Link
            key={key}
            to={path}
            className="bg-cream-card rounded-xl border border-linkedin-border p-5 shadow-lg shadow-black/20 hover:border-linkedin-blue/50 transition-all"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-linkedin-muted">{label}</p>
                <p className="text-2xl font-semibold mt-1">{stats?.[key] ?? 0}</p>
              </div>
              <Icon className="w-8 h-8 text-linkedin-blue opacity-70" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

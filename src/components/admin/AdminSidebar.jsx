import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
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

const links = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/posts", label: "Posts", icon: FileText },
  { to: "/admin/jobs", label: "Jobs", icon: Briefcase },
  { to: "/admin/messages", label: "Messages", icon: MessageSquare },
  { to: "/admin/notifications", label: "Notifications", icon: Bell },
  { to: "/admin/news", label: "News", icon: Newspaper },
  { to: "/admin/trending", label: "Trending", icon: TrendingUp },
  { to: "/admin/connections", label: "Connections", icon: Link2 },
  { to: "/admin/applications", label: "Applications", icon: ClipboardList },
];

export default function AdminSidebar() {
  return (
    <aside className="w-52 shrink-0">
      <nav className="bg-cream-card rounded-xl border border-linkedin-border shadow-lg shadow-black/20 p-2 sticky top-20">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
                isActive
                  ? "bg-linkedin-blue text-white font-medium shadow-md shadow-linkedin-blue/20"
                  : "text-linkedin-muted hover:text-linkedin-text hover:bg-cream-highlight"
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

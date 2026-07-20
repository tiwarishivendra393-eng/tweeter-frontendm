import { Link } from "react-router-dom";
import { Bookmark, Users } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getAvatarUrl } from "../../utils/avatar";

export default function LeftSidebar() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <aside className="hidden md:block">
      <div className="bg-cream-card rounded-xl border border-linkedin-border overflow-hidden sticky top-[76px] shadow-lg shadow-black/20">
        <div className="relative">
          <div
            className="h-16 bg-cover bg-center"
            style={{ backgroundImage: `url(${user.coverPhoto})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-cream-card/90 to-transparent" />
          <Link to={`/profile/${user.id}`} className="block px-4 pb-3">
            <img
              src={getAvatarUrl(user.name, user.avatar)}
              alt=""
              className="w-14 h-14 rounded-full border-2 border-cream-card object-cover -mt-7 relative z-10 ring-2 ring-linkedin-blue/20 bg-cream-highlight"
            />
            <h3 className="font-semibold text-sm mt-1 hover:text-linkedin-blue hover:underline">
              {user.username ? `@${user.username}` : user.name}
            </h3>
            {user.username && user.name && (
              <p className="text-xs text-linkedin-muted mt-0.5">{user.name}</p>
            )}
            <p className="text-xs text-linkedin-muted line-clamp-2 mt-0.5">
              {user.headline}
            </p>
          </Link>
        </div>

        <div className="border-t border-linkedin-border px-4 py-3 space-y-2 bg-cream-highlight/50">
          <div className="flex justify-between text-xs">
            <span className="text-linkedin-muted">Profile viewers</span>
            <span className="text-linkedin-blue font-semibold">
              {user.profileViews}
            </span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-linkedin-muted">Connections</span>
            <span className="text-linkedin-blue font-semibold">
              {user.connections}
            </span>
          </div>
        </div>

        <div className="border-t border-linkedin-border px-4 py-3 space-y-2">
          <Link
            to="/network"
            className="flex items-center gap-2 text-xs text-linkedin-muted hover:text-linkedin-blue transition-colors"
          >
            <Users className="w-4 h-4 text-linkedin-blue" />
            Grow your network
          </Link>
          <Link
            to="/saved"
            className="flex items-center gap-2 text-xs text-linkedin-muted hover:text-linkedin-blue transition-colors"
          >
            <Bookmark className="w-4 h-4 text-linkedin-blue" />
            Saved items
          </Link>
        </div>
      </div>
    </aside>
  );
}

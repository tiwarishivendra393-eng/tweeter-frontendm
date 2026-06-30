import { Link } from "react-router-dom";

/**
 * Compact profile summary card used in sidebars and network previews.
 */
export default function ProfileCard({ user, showConnect = false, onConnect, isConnected }) {
  return (
    <div className="bg-cream-card rounded-xl border border-linkedin-border overflow-hidden shadow-lg shadow-black/20">
      <div className="relative">
        <div
          className="h-16 bg-cover bg-center"
          style={{ backgroundImage: `url(${user.coverPhoto})` }}
        />
        <Link to={`/profile/${user.id}`} className="block px-4 pb-3">
          <img
            src={user.avatar}
            alt={user.name}
            className="w-16 h-16 rounded-full border-2 border-cream-card object-cover -mt-8 ring-2 ring-cream-deep"
          />
          <h3 className="font-semibold text-sm mt-2 hover:text-linkedin-blue hover:underline text-center">
            {user.name}
          </h3>
          <p className="text-xs text-linkedin-muted text-center line-clamp-2 mt-0.5">
            {user.headline}
          </p>
        </Link>
      </div>

      {showConnect && (
        <div className="px-4 pb-4">
          <button
            type="button"
            onClick={onConnect}
            className={`w-full py-1.5 text-sm font-semibold rounded-full border transition-colors ${
              isConnected
                ? "border-linkedin-muted text-linkedin-muted bg-cream-highlight"
                : "border-linkedin-blue text-linkedin-blue hover:bg-cream-highlight"
            }`}
          >
            {isConnected ? "Pending" : "Connect"}
          </button>
        </div>
      )}
    </div>
  );
}

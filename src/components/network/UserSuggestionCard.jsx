import { Link } from "react-router-dom";
import { getAvatarUrl } from "../../utils/avatar";

export default function UserSuggestionCard({ user, mutualConnections, onConnect, isConnected }) {
  return (
    <div className="bg-cream-card rounded-xl border border-linkedin-border p-4 flex flex-col shadow-lg shadow-black/20 hover:border-linkedin-blue/40 transition-all">
      <Link to={`/profile/${user.id}`} className="flex flex-col items-center text-center">
        <img
          src={getAvatarUrl(user.name, user.avatar)}
          alt=""
          className="w-20 h-20 rounded-full object-cover ring-2 ring-cream-deep bg-cream-highlight"
        />
        <h3 className="font-semibold text-sm mt-3 hover:text-linkedin-blue hover:underline">
          {user.username ? `@${user.username}` : user.name}
        </h3>
        {user.username && user.name && (
          <p className="text-xs text-linkedin-muted mt-0.5">{user.name}</p>
        )}
        <p className="text-xs text-linkedin-muted line-clamp-2 mt-1">
          {user.headline}
        </p>
      </Link>

      {mutualConnections > 0 && (
        <p className="text-xs text-linkedin-muted text-center mt-2">
          {mutualConnections} mutual connection
          {mutualConnections !== 1 ? "s" : ""}
        </p>
      )}

      <button
        type="button"
        onClick={onConnect}
        className={`mt-4 w-full py-1.5 text-sm font-semibold rounded-full border transition-colors ${
          isConnected
            ? "border-linkedin-muted text-linkedin-muted bg-cream-highlight"
            : "border-linkedin-blue text-linkedin-blue hover:bg-cream-highlight"
        }`}
      >
        {isConnected ? "Pending" : "Connect"}
      </button>
    </div>
  );
}

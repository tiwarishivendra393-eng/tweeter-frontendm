import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import UserSuggestionCard from "../components/network/UserSuggestionCard";
import * as networkApi from "../api/network.api";
import { dispatchRefreshBadges } from "../utils/badgeEvents";
import { getAvatarUrl } from "../utils/avatar";

export default function NetworkPage() {
  const [suggestions, setSuggestions] = useState([]);
  const [requests, setRequests] = useState([]);
  const [connected, setConnected] = useState(new Set());
  const [accepting, setAccepting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [suggestionsRes, requestsRes] = await Promise.all([
          networkApi.getSuggestions(),
          networkApi.getPendingRequests(),
        ]);
        setSuggestions(suggestionsRes.data.suggestions);
        setRequests(requestsRes.data.requests);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleConnect = async (userId) => {
    try {
      if (connected.has(userId)) return;
      await networkApi.sendConnection(userId);
      setConnected((prev) => new Set(prev).add(userId));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAccept = async (userId) => {
    setAccepting(userId);
    setError("");
    try {
      await networkApi.acceptConnection(userId);
      setRequests((prev) => prev.filter((r) => r.user.id !== userId));
      dispatchRefreshBadges();
    } catch (err) {
      setError(err.message);
    } finally {
      setAccepting(null);
    }
  };

  if (loading) {
    return (
      <div className="max-w-[1128px] mx-auto px-4 py-12 text-center">
        <p className="text-linkedin-muted text-sm">Loading suggestions...</p>
      </div>
    );
  }

  return (
    <div className="max-w-[1128px] mx-auto px-3 sm:px-4 py-4 sm:py-6">
      <div className="bg-cream-card rounded-xl border border-linkedin-border p-4 sm:p-6 mb-4 shadow-lg shadow-black/20">
        <h1 className="text-xl font-semibold">Manage my network</h1>
        <p className="text-sm text-linkedin-muted mt-1">
          Grow your professional network by connecting with people you may know.
        </p>
      </div>

      {error && (
        <p className="text-sm text-red-400 mb-4">{error}</p>
      )}

      {requests.length > 0 && (
        <section className="mb-6">
          <h2 className="text-base font-semibold mb-4 px-1">
            Invitations ({requests.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {requests.map(({ id, user }) => (
              <div
                key={id}
                className="bg-cream-card rounded-xl border border-linkedin-border p-4 flex flex-col shadow-lg shadow-black/20"
              >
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
                <button
                  type="button"
                  onClick={() => handleAccept(user.id)}
                  disabled={accepting === user.id}
                  className="mt-4 w-full py-1.5 text-sm font-semibold rounded-full bg-linkedin-blue text-white hover:bg-linkedin-blue-dark transition-colors disabled:opacity-50"
                >
                  {accepting === user.id ? "Accepting..." : "Accept"}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      <h2 className="text-base font-semibold mb-4 px-1">People you may know</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {suggestions.map(({ user, mutualConnections }) => (
          <UserSuggestionCard
            key={user.id}
            user={user}
            mutualConnections={mutualConnections}
            isConnected={connected.has(user.id)}
            onConnect={() => handleConnect(user.id)}
          />
        ))}
      </div>
    </div>
  );
}

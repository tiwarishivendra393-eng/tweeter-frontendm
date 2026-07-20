import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef, useCallback } from "react";
import {
  Search,
  Home,
  Users,
  Briefcase,
  MessageSquare,
  Bell,
  LogOut,
  User,
  Shield,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useSocket } from "../../hooks/useSocket";
import { getAvatarUrl } from "../../utils/avatar";
import * as feedApi from "../../api/feed.api";
import * as usersApi from "../../api/users.api";
import * as messagesApi from "../../api/messages.api";
import * as networkApi from "../../api/network.api";
import { REFRESH_BADGES_EVENT } from "../../utils/badgeEvents";
import { formatDateTime } from "../../utils/formatDate";

function NavBadge({ count }) {
  if (!count || count <= 0) return null;
  return (
    <span className="absolute top-0.5 right-1 w-4 h-4 bg-linkedin-blue text-white text-[10px] rounded-full flex items-center justify-center font-semibold">
      {count > 9 ? "9+" : count}
    </span>
  );
}

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { joinUser, leaveUser, onUnreadUpdate, onNewNotification } = useSocket();

  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [pendingRequests, setPendingRequests] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showSearch, setShowSearch] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const notificationsRef = useRef(null);
  const searchRef = useRef(null);
  const mobileSearchRef = useRef(null);
  const profileRef = useRef(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const loadNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const res = await feedApi.getNotifications();
      setNotifications(res.data.notifications);
      setUnreadNotifications(res.data.unreadCount);
    } catch {
      // ignore
    }
  }, [user]);

  const loadBadges = useCallback(async () => {
    if (!user) return;
    await loadNotifications();
    try {
      const [msgRes, netRes] = await Promise.all([
        messagesApi.getUnreadCount(),
        networkApi.getPendingRequests(),
      ]);
      setUnreadMessages(msgRes.data.unreadCount);
      setPendingRequests(netRes.data.count);
    } catch {
      // ignore
    }
  }, [user, loadNotifications]);

  useEffect(() => {
    if (!user) return;
    loadBadges();
    joinUser(user.id);

    const interval = setInterval(loadBadges, 30000);
    const onFocus = () => loadBadges();
    const onRefresh = () => loadBadges();

    window.addEventListener("focus", onFocus);
    window.addEventListener(REFRESH_BADGES_EVENT, onRefresh);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener(REFRESH_BADGES_EVENT, onRefresh);
      leaveUser(user.id);
    };
  }, [user, loadBadges, joinUser, leaveUser]);

  useEffect(() => {
    const cleanupUnread = onUnreadUpdate(({ unreadCount }) => {
      setUnreadMessages(unreadCount);
      loadNotifications();
    });
    const cleanupNotif = onNewNotification(() => {
      loadBadges();
    });
    return () => {
      cleanupUnread?.();
      cleanupNotif?.();
    };
  }, [onUnreadUpdate, onNewNotification, loadBadges, loadNotifications]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setShowSearch(false);
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await usersApi.searchUsers(searchQuery.trim());
        setSearchResults(res.data.users);
        setShowSearch(true);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notificationsRef.current && !notificationsRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSearch(false);
      }
      if (mobileSearchRef.current && !mobileSearchRef.current.contains(e.target)) {
        // keep panel open while typing; only close via X
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleNotificationClick = async (notification) => {
    if (!notification.read) {
      try {
        await feedApi.markNotificationRead(notification.id);
        setNotifications((prev) =>
          prev.map((n) => (n.id === notification.id ? { ...n, read: true } : n))
        );
        setUnreadNotifications((c) => Math.max(0, c - 1));
      } catch {
        // ignore
      }
    }

    setShowNotifications(false);

    if (notification.type === "connection") {
      navigate("/network");
      return;
    }
    if (notification.type === "message") {
      navigate("/messaging");
      return;
    }
    if (notification.type === "job") {
      navigate("/jobs");
      return;
    }
    if (notification.relatedUser?.id) {
      navigate(`/profile/${notification.relatedUser.id}`);
    }
  };

  const handleSelectUser = (userId) => {
    setSearchQuery("");
    setShowSearch(false);
    setMobileSearchOpen(false);
    navigate(`/profile/${userId}`);
  };

  const handleLogout = () => {
    setShowProfileMenu(false);
    logout();
    navigate("/login", { replace: true });
  };

  const isActive = (path) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  const navLinkClass = (active) =>
    `relative flex flex-col items-center justify-center px-2 md:px-3 py-2 min-w-[44px] min-h-[44px] md:min-w-[52px] transition-all duration-200 ${
      active
        ? "text-linkedin-blue after:absolute after:bottom-0 after:left-1/2 after:-translate-x-1/2 after:w-6 after:h-0.5 after:bg-linkedin-blue after:rounded-full"
        : "text-linkedin-muted hover:text-linkedin-text"
    }`;

  const bottomNavClass = (active) =>
    `relative flex flex-col items-center justify-center flex-1 min-h-[48px] py-1 transition-colors ${
      active ? "text-linkedin-blue" : "text-linkedin-muted"
    }`;

  const renderDesktopNavLink = (path, label, Icon, badgeCount = 0) => {
    const active = isActive(path);
    return (
      <Link key={path} to={path} className={navLinkClass(active)}>
        <Icon
          className={`w-5 h-5 ${active ? "text-linkedin-blue" : ""}`}
          strokeWidth={active ? 2.25 : 2}
        />
        <NavBadge count={badgeCount} />
        <span className="hidden md:block text-[11px] mt-0.5 whitespace-nowrap font-medium">
          {label}
        </span>
      </Link>
    );
  };

  const renderBottomNavLink = (path, label, Icon, badgeCount = 0) => {
    const active = isActive(path);
    return (
      <Link key={path} to={path} className={bottomNavClass(active)} aria-label={label}>
        <Icon className="w-5 h-5" strokeWidth={active ? 2.25 : 2} />
        <NavBadge count={badgeCount} />
        <span className="text-[10px] mt-0.5 font-medium">{label}</span>
      </Link>
    );
  };

  const searchResultsPanel = showSearch && (
    <div className="absolute top-full left-0 right-0 mt-2 bg-cream-card border border-linkedin-border rounded-xl shadow-xl shadow-black/30 max-h-80 overflow-y-auto z-50">
      {searching ? (
        <p className="px-4 py-3 text-sm text-linkedin-muted">Searching...</p>
      ) : searchResults.length === 0 ? (
        <p className="px-4 py-3 text-sm text-linkedin-muted">No people found</p>
      ) : (
        searchResults.map((result) => (
          <button
            key={result.id}
            type="button"
            onClick={() => handleSelectUser(result.id)}
            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-cream-highlight text-left transition-colors min-h-[44px]"
          >
            <img
              src={getAvatarUrl(result.name, result.avatar)}
              alt=""
              className="w-10 h-10 rounded-full object-cover ring-2 ring-cream-deep"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">
                {result.username ? `@${result.username}` : result.name}
              </p>
              <p className="text-xs text-linkedin-muted truncate">
                {result.username ? result.name : result.headline}
              </p>
            </div>
          </button>
        ))
      )}
    </div>
  );

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 glass-nav border-b border-linkedin-border">
        <div className="max-w-[1128px] mx-auto px-3 sm:px-4 h-[60px] flex items-center gap-2 md:gap-4">
          <Link to="/" className="shrink-0 flex items-center gap-2 group">
            <div className="w-9 h-9 bg-linkedin-blue rounded-xl flex items-center justify-center shadow-lg shadow-linkedin-blue/20 group-hover:bg-linkedin-blue-dark transition-colors">
              <span className="text-white font-bold text-lg leading-none">in</span>
            </div>
          </Link>

          {/* Desktop search */}
          <div className="hidden md:flex flex-1 max-w-[320px] relative" ref={searchRef}>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 shrink-0 text-linkedin-muted pointer-events-none" />
            <input
              type="text"
              placeholder="Search people"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => searchResults.length > 0 && setShowSearch(true)}
              className="input-field input-field--with-icon"
            />
            {searchResultsPanel}
          </div>

          {/* Mobile: search icon */}
          <button
            type="button"
            aria-label="Search"
            onClick={() => {
              setMobileSearchOpen((o) => !o);
              setShowNotifications(false);
              setShowProfileMenu(false);
            }}
            className={`md:hidden ml-auto min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg ${
              mobileSearchOpen ? "text-linkedin-blue bg-cream-highlight" : "text-linkedin-muted"
            }`}
          >
            {mobileSearchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
          </button>

          {/* Desktop primary nav */}
          <nav className="hidden md:flex items-center flex-1 justify-center gap-1">
            {renderDesktopNavLink("/", "Home", Home)}
            {renderDesktopNavLink("/network", "My Network", Users, pendingRequests)}
            {renderDesktopNavLink("/jobs", "Jobs", Briefcase)}
            {renderDesktopNavLink("/messaging", "Messaging", MessageSquare, unreadMessages)}
            {user?.role === "admin" && renderDesktopNavLink("/admin", "Admin", Shield)}
          </nav>

          <div className="flex items-center gap-0.5 md:gap-1 shrink-0">
            <div className="relative" ref={notificationsRef}>
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => {
                  setShowNotifications((open) => !open);
                  if (!showNotifications) loadNotifications();
                  setShowProfileMenu(false);
                  setMobileSearchOpen(false);
                }}
                className={navLinkClass(showNotifications)}
              >
                <Bell
                  className={`w-5 h-5 ${showNotifications ? "text-linkedin-blue" : ""}`}
                  strokeWidth={showNotifications ? 2.25 : 2}
                />
                <NavBadge count={unreadNotifications} />
                <span className="hidden md:block text-[11px] mt-0.5 font-medium">Notifications</span>
              </button>

              {showNotifications && (
                <div className="absolute top-full right-0 mt-2 w-[min(20rem,calc(100vw-2rem))] bg-cream-card border border-linkedin-border rounded-xl shadow-xl shadow-black/30 max-h-96 overflow-y-auto z-50">
                  <div className="px-4 py-3 border-b border-linkedin-border bg-cream-highlight">
                    <h3 className="font-semibold text-sm text-linkedin-text">Notifications</h3>
                  </div>
                  {notifications.length === 0 ? (
                    <p className="px-4 py-6 text-sm text-linkedin-muted text-center">
                      No notifications yet
                    </p>
                  ) : (
                    notifications.map((notification) => (
                      <button
                        key={notification.id}
                        type="button"
                        onClick={() => handleNotificationClick(notification)}
                        className={`w-full flex items-start gap-3 px-4 py-3 hover:bg-cream-highlight text-left border-b border-linkedin-border/60 last:border-b-0 transition-colors min-h-[44px] ${
                          !notification.read ? "bg-cream-highlight/60" : ""
                        }`}
                      >
                        {notification.relatedUser?.avatar ? (
                          <img
                            src={notification.relatedUser.avatar}
                            alt=""
                            className="w-10 h-10 rounded-full object-cover shrink-0 ring-2 ring-cream-deep"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-cream-highlight shrink-0" />
                        )}
                        <div className="min-w-0">
                          <p className="text-sm text-linkedin-text">{notification.message}</p>
                          <p className="text-xs text-linkedin-muted mt-1">
                            {formatDateTime(notification.createdAt)}
                          </p>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {user && (
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  aria-label="Profile menu"
                  onClick={() => {
                    setShowProfileMenu((open) => !open);
                    setShowNotifications(false);
                    setMobileSearchOpen(false);
                  }}
                  className={navLinkClass(
                    location.pathname.startsWith("/profile") || showProfileMenu
                  )}
                >
                  <img
                    src={getAvatarUrl(user.name, user.avatar)}
                    alt=""
                    className="w-6 h-6 rounded-full object-cover ring-2 ring-linkedin-blue/30 bg-cream-highlight"
                  />
                  <span className="hidden md:block text-[11px] mt-0.5 font-medium">Me</span>
                </button>

                {showProfileMenu && (
                  <div className="absolute top-full right-0 mt-2 w-[min(14rem,calc(100vw-2rem))] bg-cream-card border border-linkedin-border rounded-xl shadow-xl shadow-black/30 z-50 overflow-hidden">
                    <div className="px-4 py-3 border-b border-linkedin-border bg-cream-highlight">
                      <p className="text-sm font-semibold text-linkedin-text truncate">
                        {user.username ? `@${user.username}` : user.name}
                      </p>
                      <p className="text-xs text-linkedin-muted truncate">{user.email}</p>
                    </div>
                    <Link
                      to={`/profile/${user.id}`}
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center gap-3 px-4 py-3 text-sm text-linkedin-text hover:bg-cream-highlight transition-colors min-h-[44px]"
                    >
                      <User className="w-4 h-4 text-linkedin-blue" />
                      View profile
                    </Link>
                    {user.role === "admin" && (
                      <Link
                        to="/admin"
                        onClick={() => setShowProfileMenu(false)}
                        className="flex items-center gap-3 px-4 py-3 text-sm text-linkedin-text hover:bg-cream-highlight transition-colors min-h-[44px]"
                      >
                        <Shield className="w-4 h-4 text-linkedin-blue" />
                        Admin panel
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-3 text-sm text-linkedin-text hover:bg-cream-highlight border-t border-linkedin-border/60 transition-colors min-h-[44px]"
                    >
                      <LogOut className="w-4 h-4 text-linkedin-blue" />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Mobile search panel */}
        {mobileSearchOpen && (
          <div
            ref={mobileSearchRef}
            className="md:hidden border-t border-linkedin-border px-3 py-3 bg-cream-card relative"
          >
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-linkedin-muted pointer-events-none" />
              <input
                type="text"
                placeholder="Search people"
                value={searchQuery}
                autoFocus
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-field input-field--with-icon"
              />
            </div>
            {searchResultsPanel}
          </div>
        )}
      </header>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 glass-nav border-t border-linkedin-border pb-safe flex items-stretch">
        {renderBottomNavLink("/", "Home", Home)}
        {renderBottomNavLink("/network", "Network", Users, pendingRequests)}
        {renderBottomNavLink("/jobs", "Jobs", Briefcase)}
        {renderBottomNavLink("/messaging", "Messages", MessageSquare, unreadMessages)}
      </nav>
    </>
  );
}

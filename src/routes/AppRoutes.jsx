import { useEffect } from "react";
import { Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import GuestRoute from "./GuestRoute";
import AdminRoute from "./AdminRoute";
import MainLayout from "../components/layout/MainLayout";
import AdminLayout from "../components/layout/AdminLayout";
import AuthPage from "../pages/AuthPage";
import ForgotPasswordPage from "../pages/ForgotPasswordPage";
import ResetPasswordPage from "../pages/ResetPasswordPage";
import HomePage from "../pages/HomePage";
import ProfilePage from "../pages/ProfilePage";
import NetworkPage from "../pages/NetworkPage";
import JobsPage from "../pages/JobsPage";
import MessagingPage from "../pages/MessagingPage";
import SavedItemsPage from "../pages/SavedItemsPage";
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminUsersPage from "../pages/admin/AdminUsersPage";
import AdminPostsPage from "../pages/admin/AdminPostsPage";
import AdminJobsPage from "../pages/admin/AdminJobsPage";
import AdminMessagesPage from "../pages/admin/AdminMessagesPage";
import AdminNotificationsPage from "../pages/admin/AdminNotificationsPage";
import AdminNewsPage from "../pages/admin/AdminNewsPage";
import AdminTrendingPage from "../pages/admin/AdminTrendingPage";
import AdminConnectionsPage from "../pages/admin/AdminConnectionsPage";
import AdminApplicationsPage from "../pages/admin/AdminApplicationsPage";

// Only redirect away from the admin panel on the very first page load
// (e.g. when the browser restores an /admin URL). In-app navigation to
// /admin via the navbar still works because this runs once.
let initialLoadHandled = false;

function InitialLoadRedirect() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (initialLoadHandled) return;
    initialLoadHandled = true;
    if (location.pathname.startsWith("/admin")) {
      navigate("/", { replace: true });
    }
  }, [navigate, location.pathname]);

  return null;
}

export default function AppRoutes() {
  return (
    <>
      <InitialLoadRedirect />
      <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<AuthPage />} />
        <Route path="/register" element={<AuthPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/posts" element={<AdminPostsPage />} />
            <Route path="/admin/jobs" element={<AdminJobsPage />} />
            <Route path="/admin/messages" element={<AdminMessagesPage />} />
            <Route path="/admin/notifications" element={<AdminNotificationsPage />} />
            <Route path="/admin/news" element={<AdminNewsPage />} />
            <Route path="/admin/trending" element={<AdminTrendingPage />} />
            <Route path="/admin/connections" element={<AdminConnectionsPage />} />
            <Route path="/admin/applications" element={<AdminApplicationsPage />} />
          </Route>
        </Route>

        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/profile/:userId" element={<ProfilePage />} />
          <Route path="/network" element={<NetworkPage />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/messaging" element={<MessagingPage />} />
          <Route path="/saved" element={<SavedItemsPage />} />
        </Route>
      </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

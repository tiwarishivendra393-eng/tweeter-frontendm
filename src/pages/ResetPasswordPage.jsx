import { Navigate } from "react-router-dom";

/** Legacy reset-link route — OTP recovery lives on /forgot-password. */
export default function ResetPasswordPage() {
  return <Navigate to="/forgot-password" replace />;
}

import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";

/**
 * Shared layout shell: fixed navbar + scrollable page content.
 */
export default function MainLayout() {
  return (
    <div className="min-h-screen bg-linkedin-bg">
      <Navbar />
      <main className="pt-[60px]">
        <Outlet />
      </main>
    </div>
  );
}

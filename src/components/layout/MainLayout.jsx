import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";

/**
 * Shared layout shell: fixed navbar + scrollable page content.
 * Extra bottom padding on mobile for the fixed bottom nav.
 */
export default function MainLayout() {
  return (
    <div className="min-h-screen bg-linkedin-bg overflow-x-hidden">
      <Navbar />
      <main className="pt-[60px] pb-[calc(64px+env(safe-area-inset-bottom,0px))] md:pb-0">
        <Outlet />
      </main>
    </div>
  );
}

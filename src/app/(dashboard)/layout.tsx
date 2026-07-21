"use client";

import { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import { RootState } from "@/redux/store";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { decodeTokenRole } from "@/lib/helpers/decodeToken";
import { useRefreshTokenExpirationMonitor } from "@/hooks/useRefreshTokenExpirationMonitor";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const accessToken = useSelector(
    (state: RootState) => state.auth.access_token,
  );
  const router = useRouter();
  const tokenRole = decodeTokenRole(accessToken)?.toUpperCase();
  const isSuperAdmin = tokenRole === "SUPER_ADMIN";

  // Monitor refresh token expiration and auto-logout
  useRefreshTokenExpirationMonitor();

  useEffect(() => {
    if (!accessToken || !isSuperAdmin) {
      router.replace("/");
    }
  }, [accessToken, isSuperAdmin, router]);

  if (!accessToken || !isSuperAdmin) {
    return null;
  }

  return (
    <div className="flex min-h-screen">
      {/* Desktop Sidebar */}
      <aside
        className="bg-[#ffffff] hidden lg:flex flex-col fixed top-0 left-0 bottom-0 z-40 shadow-[2px_0_16px_rgba(0,0,0,0.02)] transition-[width] duration-250"
        style={{ width: collapsed ? 80 : 280 }}
      >
        <Sidebar collapsed={collapsed} />
      </aside>

      {/* Mobile overlay */}
      {mobileSidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
          onClick={() => setMobileSidebarOpen(false)}
        >
          <aside
            className="w-[280px] h-full flex flex-col bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            <Sidebar collapsed={false} />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div
        className="flex-1 flex flex-col min-h-screen transition-[margin] duration-250 lg:ml-[280px]"
        style={{ marginLeft: collapsed ? 80 : undefined }}
      >
        {/* Topbar */}
        <Topbar
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          setMobileSidebarOpen={setMobileSidebarOpen}
        />

        <main className="flex-1 pb-12">{children}</main>
      </div>
    </div>
  );
}

/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  SettingOutlined,
  LogoutOutlined,
  UserOutlined,
  DashboardOutlined,
  TeamOutlined,
  CalendarOutlined,
  MessageOutlined,
} from "@ant-design/icons";
import { Tooltip } from "antd";

export const sidebarItems = [
  {
    label: "Overview",
    href: "/admin/overview",
    icon: <DashboardOutlined />,
  },
  {
    label: "My Clients",
    href: "/admin/user",
    icon: <TeamOutlined />,
  },
  {
    label: "Schedule & Session",
    href: "/admin/schedule",
    icon: <CalendarOutlined />,
  },
  {
    label: "Message",
    href: "/admin/message",
    icon: <MessageOutlined />,
  },
  {
    label: "My Profile",
    href: "/admin/my-profile",
    icon: <UserOutlined />,
  },
  {
    label: "Settings",
    href: "/admin/settings",
    icon: <SettingOutlined />,
  },
];

export const Logo = ({ collapsed }: { collapsed?: boolean }) => (
  <Link href="/admin/overview" className="flex items-center gap-2.5 no-underline">
    <Image
      src="/logo.png"
      alt="Train And Maintain"
      width={collapsed ? 60 : 100}
      height={collapsed ? 60 : 100}
      className="object-contain shrink-0"
    />
  </Link>
);

export const getUserMenuItems = (router: any, onLogout?: () => void) => [
  {
    key: "logout",
    label: "Logout",
    icon: <LogoutOutlined />,
    danger: true,
    onClick: onLogout ?? (() => router.push("/login")),
  },
];

export default function Sidebar({ collapsed }: { collapsed: boolean }) {
  const pathname = usePathname();

  return (
    <div
      className="flex flex-col h-full overflow-hidden"
      style={{
        background: "linear-gradient(180deg, #162238 50%, #3E609E 100%)",
      }}
    >
      <div
        className={`shrink-0 ${collapsed ? "p-4 flex justify-center items-center" : "py-6 flex justify-center items-center"}`}
      >
        <Logo collapsed={collapsed} />
      </div>
      <nav className="flex-1 overflow-y-auto p-2 flex flex-col gap-2">
        <div className="h-full flex flex-col p-3 rounded-xl  mb-2">
          {sidebarItems.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(item.href + "/");
            const linkEl = (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex items-center gap-3 rounded-[10px] text-lg font-medium no-underline transition-all duration-200 ${collapsed ? "justify-center p-3" : "px-4 py-1.5"
                  } ${isActive ? "bg-[#3E609E]/30! border border-white/40 text-white!" : "text-slate-300! hover:bg-white/10 hover:text-white!"}`}
                style={{
                  boxShadow: isActive ? "0 4px 12px rgba(30, 14, 119, 0.3)" : "none",
                }}
              >
                <span
                  className={`text-[1.2rem] shrink-0 ${isActive ? "text-white!" : "text-slate-400!"}`}
                >
                  {item.icon}
                </span>
                {!collapsed && (
                  <span className="flex-1 text-sm">{item.label}</span>
                )}
              </Link>
            );
            return collapsed ? (
              <Tooltip key={item.href} title={item.label} placement="right">
                {linkEl}
              </Tooltip>
            ) : (
              linkEl
            );
          })}
        </div>
      </nav>
    </div>
  );
}

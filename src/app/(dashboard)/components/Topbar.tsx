"use client";

import { usePathname, useRouter } from "next/navigation";
import { UserOutlined } from "@ant-design/icons";
import { Avatar, Dropdown } from "antd";
import { getUserMenuItems } from "./Sidebar";
import { logoutHandler } from "@/utils/handleLogout";
import { useDispatch } from "react-redux";

export const getPageTitle = (path: string) => {
  if (path.startsWith("/admin/overview")) return "Overview";
  if (path.startsWith("/admin/user")) return "My Clients";
  if (path.startsWith("/admin/schedule")) return "Schedule & Session";
  if (path.startsWith("/admin/message")) return "Message";
  if (path.startsWith("/admin/my-profile")) return "My Profile";
  if (path.startsWith("/admin/settings")) return "Settings";
  return "Overview";
};

export default function Topbar({}: {
  collapsed: boolean;
  setCollapsed: (c: boolean) => void;
  setMobileSidebarOpen: (o: boolean) => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useDispatch();

  const handleLogout = () => {
    logoutHandler(dispatch, router);
    window.dispatchEvent(new Event("logout"));
  };

  return (
    <header className="h-19 mx-4 sm:mx-6 mt-4 sm:mt-6 bg-white border border-slate-200 rounded-2xl flex items-center justify-between px-6 sticky top-4 sm:top-6 z-30 shadow-sm transition-all duration-300">
      <div className="flex items-center gap-3 sm:gap-5">
        <h2 className=" font-semibold! text-sm sm:text-base m-0 tracking-wide text-slate-800 hidden sm:block">
          {getPageTitle(pathname)}
        </h2>
      </div>

      <div className="flex items-center gap-3">
        <Dropdown
          menu={{ items: getUserMenuItems(router, handleLogout) }}
          trigger={["click"]}
          placement="bottomRight"
        >
          <div className="flex items-center gap-3 cursor-pointer p-1 rounded-xl bg-slate-100 hover:bg-slate-200 transition-colors">
            <Avatar
              size={42}
              icon={<UserOutlined className="text-slate-600" />}
              style={{
                border: "2px solid transparent",
                background: "linear-gradient(180deg, #FDB62F, #FDB62F)",
              }}
            />
            <span className="font-bold text-slate-800 text-[15px] hidden sm:block mr-2">
              Admin
            </span>
          </div>
        </Dropdown>
      </div>
    </header>
  );
}

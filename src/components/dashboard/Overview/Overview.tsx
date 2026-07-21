"use client";

import {
  UserOutlined,
  CalendarOutlined,
  ScheduleOutlined,
} from "@ant-design/icons";
import { useGetAdminStatesQuery } from "@/redux/features/admin/adminApi";
import OverviewCards from "./OverviewCards";

export default function Overview() {
  const { data } = useGetAdminStatesQuery({})

  return (
    <div className="p-6 space-y-8">
      {/* Metric Cards Row matching the custom design exactly */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
        <OverviewCards />
      </div>
    </div>
  );
}

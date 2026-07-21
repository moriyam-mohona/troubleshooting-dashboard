"use client";

import {
  UserOutlined,
  CalendarOutlined,
  ScheduleOutlined,
} from "@ant-design/icons";
import MetricCard from "./MetricCard";
import BookingTable from "./BookingTable";
import { useGetAdminStatesQuery } from "@/redux/features/admin/adminApi";

export default function Overview() {
  const { data } = useGetAdminStatesQuery({})

  return (
    <div className="p-6 space-y-8">
      {/* Metric Cards Row matching the custom design exactly */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
        <MetricCard
          title="Total Clinets"
          value={data?.data?.totalUsers}
          icon={<UserOutlined />}
        />
        <MetricCard
          title="Today's Sessions"
          value={data?.data?.todaySessions}
          icon={<CalendarOutlined />}
        />
        <MetricCard
          title="Booking Request"
          value={data?.data?.pendingBookingRequests}
          icon={<ScheduleOutlined />}
        />
      </div>

      {/* Recent Booking Request Table List */}
      <BookingTable />
    </div>
  );
}

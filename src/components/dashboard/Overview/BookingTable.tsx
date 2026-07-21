"use client";

import React, { useState, useEffect } from "react";
import {
  Table, Tag, Input, Dropdown, Button, Space, message
} from "antd";
import { SearchOutlined, DownOutlined, EyeOutlined } from "@ant-design/icons";
import { useRouter } from "next/navigation";
import { useGetAllBookingsQuery } from "@/redux/features/admin/adminApi";
import dayjs from "dayjs";

export interface BookingItem {
  key: string;
  name: string;
  email: string;
  date: string;
  timeSlot: string;
  type: string;
  status: "Confirm" | "Pending";
}

const getStatusStyles = (status: string) => {
  switch (status) {
    case "Confirm":
    case "Confirmed":
      return "border-[#0D9488]! text-[#0D9488]!";
    case "Pending":
      return "border-[#D97706]! text-[#D97706]!";
    case "Completed":
      return "border-[#2563EB]! text-[#2563EB]!";
    case "Cancel":
    case "Canceled":
    case "Decline":
    case "Declined":
      return "border-[#EF4444]! text-[#EF4444]!";
    default:
      return "border-slate-300! text-slate-500!";
  }
};

export default function BookingTable() {
  const router = useRouter();
  const [searchText, setSearchText] = useState("");
  const [filterStatus, setFilterStatus] = useState<"Confirm" | "Pending" | "All">("All");
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchText);
      setPage(1);
    }, 500);

    return () => {
      clearTimeout(handler);
    };
  }, [searchText]);

  useEffect(() => {
    setPage(1);
  }, [filterStatus]);

  const queryParams: any = {
    page,
    limit,
  };

  if (debouncedSearch) {
    queryParams.searchTerm = debouncedSearch;
  }

  queryParams.status = filterStatus === "All"
    ? ""
    : filterStatus === "Confirm"
      ? "CONFIRMED"
      : "PENDING";

  const { data: AllBookingsData, isLoading } = useGetAllBookingsQuery(queryParams);

  useEffect(() => {
    const bookingsList = Array.isArray(AllBookingsData?.data)
      ? AllBookingsData.data
      : Array.isArray(AllBookingsData?.data?.data)
        ? AllBookingsData.data.data
        : null;

    if (bookingsList) {
      const mapped = bookingsList.map((b: any) => {
        const clientName = b.user?.name || "N/A";
        const clientEmail = b.user?.email || "N/A";
        const dateVal = b.createdAt ? dayjs(b.createdAt).format("MMM DD, YYYY").toLowerCase() : "N/A";
        const timeSlot = b.scheduledTime || "N/A";

        const rawType = b.service?.type || "N/A";
        const typeFormatted = rawType.charAt(0).toUpperCase() + rawType.slice(1).toLowerCase();

        const statusVal = b.status === "CONFIRMED" ? "Confirm" : "Pending";

        return {
          key: b.id || b._id,
          name: clientName,
          email: clientEmail,
          date: dateVal,
          timeSlot: timeSlot,
          type: typeFormatted,
          status: statusVal,
        } as BookingItem;
      });
      setBookings(mapped);
    } else {
      setBookings([]);
    }
  }, [AllBookingsData]);


  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchText(e.target.value);
  };

  const handleDelete = (key: string) => {
    setBookings((prev) => prev.filter((item) => item.key !== key));
    message.success("Booking request deleted successfully.");
  };

  const meta = AllBookingsData?.data?.meta || AllBookingsData?.meta;
  const totalItems = meta?.total || meta?.totalCount || meta?.count || bookings.length || 0;

  const columns = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      render: (text: string) => <span className="font-medium text-slate-800 text-sm">{text}</span>,
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      render: (text: string) => <span className="text-slate-500 text-sm">{text}</span>,
    },
    {
      title: "Date",
      dataIndex: "date",
      key: "date",
      render: (text: string) => <span className="text-slate-600 text-sm">{text}</span>,
    },
    {
      title: "Time Slot",
      dataIndex: "timeSlot",
      key: "timeSlot",
      render: (text: string) => <span className="text-slate-600 text-sm">{text}</span>,
    },
    {
      title: "Type",
      dataIndex: "type",
      key: "type",
      render: (text: string) => <span className="text-slate-600 text-sm">{text}</span>,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: string) => (
        <Tag
          className={`px-5! py-0.5 rounded-full! text-sm! text-center border! ${getStatusStyles(status)}`}
        >
          {status}
        </Tag>
      ),
    },
    {
      title: "Action",
      key: "action",
      render: (_: any, record: BookingItem) => (
        <Space size="middle">
          <Button
            type="text"
            shape="circle"
            className="hover:bg-slate-100 transition-colors flex items-center justify-center h-8 w-8"
            icon={<EyeOutlined className="text-slate-500 hover:text-slate-850 text-base" />}
            onClick={() => router.push(`/admin/overview/${record.key}`)}
          />
          {/* <Popconfirm
            title="Delete booking request"
            description="Are you sure you want to delete this booking request?"
            onConfirm={() => handleDelete(record.key)}
            okText="Yes"
            cancelText="No"
            okButtonProps={{ danger: true }}
            placement="left"
          >
            <Button
              type="text"
              shape="circle"
              className="hover:bg-red-50 transition-colors flex items-center justify-center h-8 w-8"
              icon={<DeleteOutlined className="text-red-500! hover:text-red-700! text-sm!" />}
            />
          </Popconfirm> */}
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Search and Filters Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <h2 className="text-[#2686C3] text-3xl font-bold tracking-tight shrink-0">Recent Booking Request</h2>
        <div className="flex-1 max-w-xl">
          <Input
            placeholder="Search by name / email"
            value={searchText}
            onChange={handleSearch}
            prefix={<SearchOutlined className="text-slate-400 mr-2 text-lg" />}
            className="w-full h-11 rounded-xl text-slate-750 bg-white border border-slate-200"
          />
        </div>
        <Dropdown
          menu={{
            items: [
              { key: "All", label: "All" },
              { key: "Confirm", label: "Confirm" },
              { key: "Pending", label: "Pending" },
            ],
            onClick: ({ key }) => setFilterStatus(key as "Confirm" | "Pending" | "All"),
          }}
          trigger={["click"]}
        >
          <Button className="h-11 rounded-xl px-5 font-semibold text-slate-700 flex items-center gap-2 border border-slate-200 bg-white hover:text-primary! hover:border-primary! min-w-28 justify-between">
            {filterStatus} <DownOutlined className="text-xs text-slate-400" />
          </Button>
        </Dropdown>
      </div>

      {/* Booking Table list */}
      <div className="rounded-2xl bg-white border border-slate-100/50 shadow-[0_4px_24px_rgba(0,0,0,0.02)]">
        <Table
          dataSource={bookings}
          columns={columns}
          pagination={{
            current: page,
            pageSize: limit,
            total: totalItems,
            onChange: (p, s) => {
              setPage(p);
              setLimit(s);
            },
            showSizeChanger: true,
            className: "pt-4 px-4 pb-4",
          }}
          loading={isLoading}
          className="booking-table-styled"
        />
      </div>
    </div>
  );
}

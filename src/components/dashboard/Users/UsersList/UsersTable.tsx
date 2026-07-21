"use client";

import React, { useState, useEffect } from "react";
import { Table, Tag, Input, Button, Space, message, Popconfirm } from "antd";
import { SearchOutlined, EyeOutlined, DeleteOutlined } from "@ant-design/icons";
import { useRouter } from "next/navigation";
import dayjs from "dayjs";
import { useGetAllUsersQuery } from "@/redux/features/admin/adminApi";

interface ClientItem {
  key: string;
  id: string;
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

export default function UsersTable() {
  const router = useRouter();
  const [searchText, setSearchText] = useState("");
  const [clients, setClients] = useState<ClientItem[]>([]);

  const { data: users, isLoading } = useGetAllUsersQuery({});

  useEffect(() => {
    const userList = Array.isArray(users?.data)
      ? users.data
      : Array.isArray(users?.data?.data)
        ? users.data.data
        : null;

    if (userList) {
      const mapped = userList.map((u: any) => {
        const dateVal = u.createdAt ? dayjs(u.createdAt).format("MMM DD, YYYY").toLowerCase() : "-";
        const timeSlotVal = u.lastLogin ? dayjs(u.lastLogin).format("h:mm A") : "3:00 Pm";
        const statusVal = u.isActive ? "Confirm" : "Pending";

        const typeVal = u.role === "SUPER_ADMIN" ? "Admin" : "Agility";

        return {
          key: u.id,
          id: u.id,
          name: u.name || "N/A",
          email: u.email || "N/A",
          date: dateVal,
          timeSlot: timeSlotVal,
          type: typeVal,
          status: statusVal,
        } as ClientItem;
      });
      setClients(mapped);
    }
  }, [users]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchText(e.target.value);
  };

  const handleDelete = (key: string) => {
    setClients((prev) => prev.filter((item) => item.id !== key));
    message.success("Client record deleted successfully.");
  };

  // Filter clients by search text
  const filteredClients = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(searchText.toLowerCase()) ||
      c.email.toLowerCase().includes(searchText.toLowerCase())
  );

  const columns = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      render: (text: string) => <span className="font-semibold text-slate-800 text-sm">{text}</span>,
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
      render: (_: any, record: ClientItem) => (
        <Space size="middle">
          <Button
            type="text"
            shape="circle"
            className="hover:bg-slate-100 transition-colors flex items-center justify-center h-8 w-8"
            icon={<EyeOutlined className="text-slate-500 hover:text-slate-850 text-base" />}
            onClick={() => router.push(`/admin/user/${record?.id}`)}
          />
          <Popconfirm
            title="Delete client record"
            description="Are you sure you want to delete this client record?"
            onConfirm={() => handleDelete(record?.id)}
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
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="p-6 space-y-8">
      {/* Search and Filters Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <h2 className="text-[#2686C3] text-3xl font-bold tracking-tight shrink-0">My Clients</h2>
        <div className="flex-1 max-w-xl">
          <Input
            placeholder="Search by name"
            value={searchText}
            onChange={handleSearch}
            prefix={<SearchOutlined className="text-slate-400 mr-2 text-lg" />}
            className="w-full h-11 rounded-xl text-slate-750 bg-white border border-slate-200"
          />
        </div>
      </div>

      {/* Booking Table list */}
      <div className="overflow-hidden rounded-2xl bg-white border border-slate-100/50 shadow-[0_4px_24px_rgba(0,0,0,0.02)]">
        <Table
          dataSource={filteredClients}
          columns={columns}
          pagination={false}
          loading={isLoading}
          className="booking-table-styled"
        />
      </div>
    </div>
  );
}

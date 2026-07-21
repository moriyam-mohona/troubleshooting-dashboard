"use client";

import React, { useEffect, useState } from "react";
import { Button, Card, Select, Spin } from "antd";
import { LeftOutlined } from "@ant-design/icons";
import { useRouter } from "next/navigation";
import dayjs from "dayjs";
import { useGetSingleUserQuery } from "@/redux/features/admin/adminApi";
import GalleryInfo from "./GalleryInfo";
import SessionsInfo from "./SessionsInfo";
import PaymentsInfo from "./PaymentsInfo";

interface UserDetailProps {
  id: string;
}

export default function UserDetail({ id }: UserDetailProps) {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"gallery" | "sessions" | "payments">("gallery");
  const [status, setStatus] = useState<string>("Pending");

  const { data: userData, isLoading } = useGetSingleUserQuery(id);
  const client = userData?.data || userData;

  useEffect(() => {
    if (client?.status) {
      setStatus(client.status);
    } else if (client?.isActive !== undefined) {
      setStatus(client.isActive ? "Confirm" : "Pending");
    }
  }, [client]);

  // Helper initials
  const getInitials = (name: string) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Spin size="large" />
      </div>
    );
  }

  const clientName = client?.name || "-";
  const clientEmail = client?.email || "-";
  const clientPhone = client?.phone || "-";

  // Extract details from first active booking if present
  const activeBooking = client?.bookings?.[0];
  const serviceDate = activeBooking?.createdAt
    ? dayjs(activeBooking.createdAt).format("DD MMM YYYY")
    : client?.createdAt
      ? dayjs(client.createdAt).format("DD MMM YYYY")
      : "-";
  const serviceDay = activeBooking?.createdAt
    ? dayjs(activeBooking.createdAt).format("dddd")
    : client?.createdAt
      ? dayjs(client.createdAt).format("dddd")
      : "-";

  return (
    <div className="space-y-6">
      {/* Back button */}
      <div className="flex items-center justify-between">
        <Button
          type="text"
          icon={<LeftOutlined />}
          onClick={() => router.push("/admin/user")}
          className="text-slate-600 hover:text-primary! font-semibold flex items-center gap-1.5 px-0 h-auto text-base"
        >
          Back to Clients
        </Button>
      </div>

      {/* Profile Header Box */}
      <Card bordered={false} className="shadow-sm border border-slate-100/50 rounded-2xl bg-white mb-6!">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-white! font-bold text-xl shadow-sm">
              {getInitials(clientName)}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800 leading-tight">{clientName}</h2>
              <p className="text-slate-500 text-sm mt-0.5">{clientEmail}</p>
              <p className="text-slate-500 text-sm leading-tight">{clientPhone}</p>
            </div>
          </div>

          <div className="flex flex-wrap md:flex-nowrap items-center gap-8 text-sm">
            <div className="space-y-1">
              <span className="text-slate-400 font-medium block">Service Date:</span>
              <span className="text-slate-700 font-semibold">{serviceDate}</span>
            </div>
            <div className="space-y-1">
              <span className="text-slate-400 font-medium block">Service Day:</span>
              <span className="text-slate-700 font-semibold">{serviceDay}</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Tab Switcher List */}
      <div className="flex items-center gap-8 border-b border-slate-100 pb-2 px-2">
        <button
          onClick={() => setActiveTab("gallery")}
          className={`pb-1.5 font-semibold text-base transition-all relative outline-none cursor-pointer! ${activeTab === "gallery" ? "text-primary!" : "text-slate-600 hover:text-primary!"
            }`}
        >
          Gallery
          {activeTab === "gallery" && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("sessions")}
          className={`pb-1.5 font-semibold text-base transition-all relative outline-none cursor-pointer! ${activeTab === "sessions" ? "text-primary!" : "text-slate-600 hover:text-primary!"
            }`}
        >
          Sessions
          {activeTab === "sessions" && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("payments")}
          className={`pb-1.5 font-semibold text-base transition-all relative outline-none cursor-pointer! ${activeTab === "payments" ? "text-primary!" : "text-slate-600 hover:text-primary!"
            }`}
        >
          Payments
          {activeTab === "payments" && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
          )}
        </button>
      </div>

      {/* RENDER CONTENT PANELS */}
      {activeTab === "gallery" && <GalleryInfo id={id} />}

      {activeTab === "sessions" && (
        <SessionsInfo id={id} clientBookings={client?.bookings} clientCreatedAt={client?.createdAt} />
      )}

      {activeTab === "payments" && <PaymentsInfo id={id} clientBookings={client?.bookings} />}
    </div>
  );
}

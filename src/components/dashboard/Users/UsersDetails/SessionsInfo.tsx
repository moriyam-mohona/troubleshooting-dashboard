"use client";

import { useState, useEffect } from "react";
import { Button, Card, Tag, Table, Modal, Select, DatePicker, Form, message, Spin, Input, TimePicker } from "antd";
import { PlusOutlined, MoreOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";

dayjs.extend(customParseFormat);
import { useGetBookingListOfUserQuery, useUpdateBookingStatusMutation } from "@/redux/features/admin/adminApi";

interface SessionItem {
  key: string;
  date: string;
  time: string;
  type: string;
  status: "Completed" | "Upcoming";
  raw?: any;
}

interface SessionsInfoProps {
  id?: string;
  clientBookings?: any[];
  clientCreatedAt?: string;
}

export default function SessionsInfo({ id, clientBookings = [], clientCreatedAt }: SessionsInfoProps) {
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [addSessionModalOpen, setAddSessionModalOpen] = useState(false);
  const [updateModalOpen, setUpdateModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [sessionForm] = Form.useForm();
  const [updateForm] = Form.useForm();

  const { data: bookingData, isLoading, refetch } = useGetBookingListOfUserQuery(id, { skip: !id });
  const [updateBookingStatus, { isLoading: isUpdating }] = useUpdateBookingStatusMutation();

  const bookingsToUse = bookingData?.data || clientBookings;

  // Sync bookings data to sessions state dynamically
  useEffect(() => {
    if (bookingsToUse && Array.isArray(bookingsToUse)) {
      const mappedSessions = bookingsToUse.map((b: any) => {
        const rawDate = b.scheduledDate || b.createdAt;
        const dateVal = rawDate ? dayjs(rawDate).format("MMM DD, YYYY").toLowerCase() : "-";
        const timeVal = b.scheduledTime || "3:00 PM";

        const rawType = b.subcategory?.name || b.service?.type || "Agility";
        const typeVal = rawType.charAt(0).toUpperCase() + rawType.slice(1).toLowerCase();

        const statusVal = b.status === "CONFIRMED" ? "Completed" : "Upcoming";

        return {
          key: b.id || b._id,
          date: dateVal,
          time: timeVal,
          type: typeVal,
          status: statusVal,
          raw: b,
        } as SessionItem;
      });
      setSessions(mappedSessions);
    }
  }, [bookingData, clientBookings]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spin size="large" />
      </div>
    );
  }

  // Sessions handlers
  const handleAddSessionSubmit = (values: any) => {
    const formattedDate = values.date ? values.date.format("MMM DD,YYYY").toLowerCase() : "jun 10,2026";
    const newSession: SessionItem = {
      key: Date.now().toString(),
      date: formattedDate,
      time: values.time || "10:00 AM",
      type: values.type || "Tots",
      status: "Upcoming",
    };
    setSessions([newSession, ...sessions]);
    message.success("Session added successfully.");
    setAddSessionModalOpen(false);
    sessionForm.resetFields();
  };

  const handleOpenUpdateModal = (record: SessionItem) => {
    const rawBooking = record.raw;
    setSelectedBooking(rawBooking);

    const parsedTime = rawBooking?.scheduledTime
      ? dayjs(rawBooking.scheduledTime, "h:mm A")
      : null;

    updateForm.setFieldsValue({
      date: rawBooking?.scheduledDate ? dayjs(rawBooking.scheduledDate) : null,
      time: parsedTime,
      status: rawBooking?.status || "PENDING",
    });
    setUpdateModalOpen(true);
  };

  const handleUpdateBookingSubmit = async (values: any) => {
    if (!selectedBooking) return;
    try {
      const payload = {
        scheduledDate: values.date ? values.date.toISOString() : null,
        scheduledTime: values.time ? values.time.format("h:mm A") : "",
        status: values.status,
      };

      await updateBookingStatus({
        bookingId: selectedBooking.id || selectedBooking._id,
        data: payload,
      }).unwrap();

      message.success("Booking updated successfully!");
      setUpdateModalOpen(false);
      setSelectedBooking(null);
      refetch();
    } catch (err: any) {
      console.error(err);
      message.error(err?.data?.message || "Failed to update booking status.");
    }
  };

  const sessionColumns = [
    {
      title: "Date",
      dataIndex: "date",
      key: "date",
      render: (text: string) => <span className="text-slate-600 font-medium text-sm">{text}</span>,
    },
    {
      title: "Time",
      dataIndex: "time",
      key: "time",
      render: (text: string) => <span className="text-slate-600 font-medium text-sm">{text}</span>,
    },
    {
      title: "Type",
      dataIndex: "type",
      key: "type",
      render: (text: string) => <span className="text-slate-600 font-medium text-sm">{text}</span>,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: "Completed" | "Upcoming") => {
        const isCompleted = status === "Completed";
        return (
          <Tag
            className={`px-4 py-0.5 rounded-full! text-xs font-semibold text-center border bg-white ${
              isCompleted ? "border-green-600! text-green-600!" : "border-amber-400! text-amber-500!"
            }`}
          >
            {status}
          </Tag>
        );
      },
    },
    {
      title: "Action",
      key: "action",
      render: (_: any, record: SessionItem) => (
        <Button
          type="text"
          shape="circle"
          icon={<MoreOutlined className="text-slate-500 text-base" />}
          onClick={() => handleOpenUpdateModal(record)}
        />
      ),
    },
  ];

  // Extract details from first active booking if present
  const activeBooking = bookingsToUse?.[0];
  const serviceDate = activeBooking?.createdAt
    ? dayjs(activeBooking.createdAt).format("DD MMM YYYY")
    : clientCreatedAt
    ? dayjs(clientCreatedAt).format("DD MMM YYYY")
    : "-";
  const serviceDay = activeBooking?.createdAt
    ? dayjs(activeBooking.createdAt).format("dddd")
    : clientCreatedAt
    ? dayjs(clientCreatedAt).format("dddd")
    : "-";

  const serviceName = activeBooking?.service?.name || "-";
  const servicePlan = activeBooking?.plan?.frequency
    ? activeBooking.plan.frequency.replace(/_/g, " ").toLowerCase()
    : "-";
  const expiresDate = activeBooking?.createdAt
    ? dayjs(activeBooking.createdAt).add(1, "month").format("DD MMM YYYY")
    : "-";

  return (
    <div className="space-y-6">
      {/* Service subheader */}
      <Card bordered={false} className="shadow-sm border border-slate-100 rounded-2xl bg-white mb-6!" styles={{ body: { padding: "20px 24px" } }}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <span className="text-slate-400 block font-medium text-xs">Service Name:</span>
            <span className="text-slate-700 font-semibold text-sm mt-1 block">{serviceName}</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium text-xs">Purchased on:</span>
            <span className="text-slate-700 font-semibold text-sm mt-1 block">{serviceDate}</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium text-xs">Service Plan:</span>
            <span className="text-slate-700 font-semibold text-sm mt-1 block capitalize">{servicePlan}</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium text-xs">Expires on:</span>
            <span className="text-slate-700 font-semibold text-sm mt-1 block">{expiresDate}</span>
          </div>
        </div>
      </Card>

      {/* Table display */}
      <div className="rounded-2xl bg-white border border-slate-100/50 shadow-sm">
        <Table
          dataSource={sessions}
          columns={sessionColumns}
          pagination={false}
          className="booking-table-styled"
        />
      </div>

      {/* ADD SESSION MODAL */}
      <Modal
        title={<span className="text-lg font-bold text-slate-800">Add a session</span>}
        open={addSessionModalOpen}
        onCancel={() => setAddSessionModalOpen(false)}
        footer={null}
        destroyOnClose
        centered
        className="modal-custom"
      >
        <Form form={sessionForm} layout="vertical" onFinish={handleAddSessionSubmit} className="pt-4 space-y-4">
          <Form.Item name="date" label={<span className="font-semibold text-slate-700">Select Date</span>} rules={[{ required: true, message: "Please select date" }]}>
            <DatePicker className="w-full h-11 rounded-xl" format="MMM DD, YYYY" />
          </Form.Item>
          <Form.Item name="time" label={<span className="font-semibold text-slate-700">Select time frame</span>} initialValue="10:00 AM">
            <Select className="h-11 select-custom" options={[
              { value: "10:00 AM", label: "10:00 AM" },
              { value: "11:00 AM", label: "11:00 AM" },
              { value: "03:00 PM", label: "03:00 PM" }
            ]} />
          </Form.Item>
          <Form.Item name="type" label={<span className="font-semibold text-slate-700">Type</span>} initialValue="Tots">
            <Select className="h-11 select-custom" options={[{ value: "Tots", label: "Tots" }]} />
          </Form.Item>
          <div className="flex justify-end gap-3 pt-2">
            <Button onClick={() => setAddSessionModalOpen(false)} className="h-11 rounded-xl px-5 font-semibold text-slate-500 bg-slate-100 hover:text-slate-700 border-none">
              Cancel
            </Button>
            <Button type="primary" htmlType="submit" className="h-11 rounded-xl px-5 font-semibold bg-primary! text-white! hover:bg-primary-dark! border-none shadow-none">
              Update
            </Button>
          </div>
        </Form>
      </Modal>

      {/* UPDATE BOOKING STATUS MODAL */}
      <Modal
        title={<span className="text-lg font-bold text-slate-800">Update Booking Status</span>}
        open={updateModalOpen}
        onCancel={() => {
          if (!isUpdating) {
            setUpdateModalOpen(false);
            setSelectedBooking(null);
          }
        }}
        closable={!isUpdating}
        maskClosable={!isUpdating}
        footer={null}
        destroyOnClose
        centered
        className="modal-custom"
      >
        <Form form={updateForm} layout="vertical" onFinish={handleUpdateBookingSubmit} className="pt-4 space-y-4">
          <Form.Item name="date" label={<span className="font-semibold text-slate-700">Scheduled Date</span>}>
            <DatePicker className="w-full h-11 rounded-xl" />
          </Form.Item>
          <Form.Item name="time" label={<span className="font-semibold text-slate-700">Scheduled Time</span>} rules={[{ required: true, message: "Please select scheduled time" }]}>
            <TimePicker use12Hours format="h:mm A" className="w-full h-11 rounded-xl" disabled={isUpdating} />
          </Form.Item>
          <Form.Item name="status" label={<span className="font-semibold text-slate-700">Booking Status</span>} rules={[{ required: true, message: "Please select status" }]}>
            <Select
              className="h-11 select-custom"
              disabled={isUpdating}
              options={[
                { value: "PENDING", label: "Pending" },
                { value: "CONFIRMED", label: "Confirmed" },
                { value: "COMPLETED", label: "Completed" },
                { value: "CANCELLED", label: "Cancelled" },
              ]}
            />
          </Form.Item>

          <div className="flex justify-end gap-3 pt-2">
            <Button
              onClick={() => {
                setUpdateModalOpen(false);
                setSelectedBooking(null);
              }}
              className="h-11 rounded-xl px-5 font-semibold text-slate-500 bg-slate-100 hover:text-slate-700 border-none"
              disabled={isUpdating}
            >
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={isUpdating}
              className="h-11 rounded-xl px-5 font-semibold bg-primary! text-white! hover:bg-primary-dark! border-none shadow-none"
            >
              Update
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Button, Modal, DatePicker, Form, message, Spin, List, Switch, Popconfirm, Tooltip, Select } from "antd";
import { PlusOutlined, CloseOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useGetAllAvailableSlotQuery, useCreateAvailableSlotMutation, useDeleteAvailableSlotMutation, useUpdateAvailableSlotMutation } from "@/redux/features/schedule/scheduleApi";
import CalendarView from "./CalendarView";

interface SlotItem {
  key: string;
  id: string;
  date: string;
  startTime: string;
  isBooked: boolean;
  isActive: boolean;
}

const TIME_OPTIONS = [
  "12:00 AM", "01:00 AM", "02:00 AM", "03:00 AM", "04:00 AM", "05:00 AM",
  "06:00 AM", "07:00 AM", "08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM",
  "12:00 PM", "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM",
  "06:00 PM", "07:00 PM", "08:00 PM", "09:00 PM", "10:00 PM", "11:00 PM"
];

export default function Schedule() {
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [form] = Form.useForm();

  const { data: availableSlots, isLoading, refetch } = useGetAllAvailableSlotQuery({});
  const [createAvailableSlot, { isLoading: isCreating }] = useCreateAvailableSlotMutation();
  const [deleteAvailableSlot] = useDeleteAvailableSlotMutation();
  const [updateAvailableSlot] = useUpdateAvailableSlotMutation();
  const [togglingDates, setTogglingDates] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [selectedDate, setSelectedDate] = useState<dayjs.Dayjs>(dayjs());

  const slotsList: SlotItem[] = (availableSlots?.data || []).map((slot: any) => ({
    key: slot.id || slot._id,
    id: slot.id || slot._id,
    date: slot.date,
    startTime: slot.startTime,
    isBooked: !!slot.isBooked,
    isActive: !!slot.isActive,
  }));

  // Transform slotsList into the availability format expected by CalendarView
  const availability: Record<string, { available: boolean; slots: string[] }> = {};
  slotsList.forEach((slot) => {
    const dateStr = dayjs(slot.date).format("YYYY-MM-DD");
    if (!availability[dateStr]) {
      availability[dateStr] = {
        available: false,
        slots: [],
      };
    }
    if (slot.isActive) {
      availability[dateStr].available = true;
      availability[dateStr].slots.push(slot.startTime);
    }
  });


  // Group slots by date and sort chronologically
  const grouped: { [key: string]: SlotItem[] } = {};
  slotsList.forEach((slot) => {
    const dateKey = dayjs(slot.date).format("YYYY-MM-DD");
    if (!grouped[dateKey]) {
      grouped[dateKey] = [];
    }
    grouped[dateKey].push(slot);
  });

  const groupedList = Object.keys(grouped)
    .map((dateKey) => {
      const slots = [...grouped[dateKey]].sort((a, b) => {
        const aTime = dayjs(`2026-01-01 ${a.startTime}`, "YYYY-MM-DD hh:mm A");
        const bTime = dayjs(`2026-01-01 ${b.startTime}`, "YYYY-MM-DD hh:mm A");
        return aTime.diff(bTime);
      });

      return {
        dateKey,
        slots,
      };
    })
    .sort((a, b) => dayjs(a.dateKey).diff(dayjs(b.dateKey)));

  const handleAddSlotSubmit = async (values: any) => {
    setIsSubmitting(true);
    try {
      const selectedDateISO = values.date ? values.date.toISOString() : null;
      const selectedTimes = values.times || [];

      const payload = {
        date: selectedDateISO,
        times: selectedTimes,
      };

      await createAvailableSlot(payload).unwrap();

      message.success("Available slots created successfully!");
      setAddModalOpen(false);
      form.resetFields();
      refetch();
    } catch (err: any) {
      console.error(err);
      message.error(err?.data?.message || "Failed to create available slots.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleDay = async (dateKey: string, daySlots: SlotItem[], checked: boolean) => {
    setTogglingDates((prev) => [...prev, dateKey]);
    try {
      await Promise.all(
        daySlots.map((slot) =>
          updateAvailableSlot({
            id: slot.id,
            data: { isActive: checked },
          }).unwrap()
        )
      );
      message.success(`Availability for ${dayjs(dateKey).format("MMMM DD")} updated successfully.`);
      refetch();
    } catch (err: any) {
      console.error(err);
      message.error(err?.data?.message || "Failed to update availability status.");
    } finally {
      setTogglingDates((prev) => prev.filter((d) => d !== dateKey));
    }
  };

  const handleDeleteSlot = async (slotId: string) => {
    try {
      await deleteAvailableSlot(slotId).unwrap();
      message.success("Slot deleted successfully.");
      refetch();
    } catch (err: any) {
      console.error(err);
      message.error(err?.data?.message || "Failed to delete slot.");
    }
  };

  return (
    <div className="p-4 sm:p-6 min-h-screen flex flex-col gap-6 bg-slate-50/30">
      {/* Page Title & Details */}
      <div className="flex items-center justify-between gap-6 shrink-0">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-bold text-slate-800 m-0">Schedule</h2>
          <p className="text-sm text-slate-500">
            View and manage all available time slots list wise.
          </p>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            form.resetFields();
            setAddModalOpen(true);
          }}
          className="h-10 rounded-xl px-4 font-semibold bg-primary! text-white! hover:bg-primary-dark! border-none flex items-center gap-1.5"
        >
          Add Time Slot
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20 flex-1">
          <Spin size="large" />
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-slate-100/50 shadow-sm p-6 flex flex-col gap-6 flex-1">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="text-lg font-bold text-slate-800 m-0">Set Your Availability</h3>
            <p className="text-sm text-slate-400 m-0 mt-1">
              Choose which days and times clients can request sessions.
            </p>
          </div>

          <List
            dataSource={groupedList}
            pagination={{
              pageSize: 10,
              align: "center",
              className: "pt-4",
            }}
            renderItem={(item) => {
              const { dateKey, slots } = item;
              const isDayActive = slots.some((s) => s.isActive);
              const formattedDate = dayjs(dateKey).format("MMM DD, YYYY").toLowerCase();

              return (
                <List.Item className="border-b border-slate-100/60 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full">
                  <div className="flex items-center gap-4 min-w-[200px]">
                    <span className="text-sm font-bold text-slate-600 capitalize">
                      {formattedDate}
                    </span>
                    <Switch
                      checked={isDayActive}
                      loading={togglingDates.includes(dateKey)}
                      onChange={(checked) => handleToggleDay(dateKey, slots, checked)}
                      className="bg-slate-350"
                    />
                  </div>

                  <div className="flex flex-1 flex-wrap items-center gap-2">
                    {slots.map((slot) => {
                      const isSlotBooked = slot.isBooked;
                      const isSlotActive = slot.isActive;

                      return (
                        <div
                          key={slot.id}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all shadow-sm ${isSlotBooked
                            ? "bg-amber-50/50 border-amber-200 text-amber-650"
                            : !isSlotActive
                              ? "bg-slate-50 border-slate-200 text-slate-400 opacity-60"
                              : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                            }`}
                        >
                          <span className="text-xs font-semibold">{slot.startTime}</span>
                          {isSlotBooked ? (
                            <Tooltip title="This slot has been booked by a client.">
                              <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full font-bold scale-90">
                                Booked
                              </span>
                            </Tooltip>
                          ) : (
                            <Popconfirm
                              title="Delete this slot?"
                              onConfirm={() => handleDeleteSlot(slot.id)}
                              okText="Yes"
                              cancelText="No"
                              placement="top"
                            >
                              <button
                                type="button"
                                className="text-slate-400 hover:text-red-500 transition-colors flex items-center justify-center text-[10px] cursor-pointer"
                              >
                                <CloseOutlined />
                              </button>
                            </Popconfirm>
                          )}
                        </div>
                      );
                    })}

                    <button
                      onClick={() => {
                        form.setFieldsValue({ date: dayjs(dateKey) });
                        setAddModalOpen(true);
                      }}
                      type="button"
                      className="flex items-center gap-1 px-4 py-1.5 rounded-full bg-[#2686C3] hover:bg-[#1a70a8] active:scale-95 text-xs font-bold text-white! transition-all shadow-sm cursor-pointer border-none"
                    >
                      <PlusOutlined /> Add Slot
                    </button>
                  </div>
                </List.Item>
              );
            }}
          />
        </div>
      )}
      <CalendarView
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
        availability={availability}
      />
      {/* ADD AVAILABLE SLOT MODAL */}
      <Modal
        title={<span className="text-lg font-bold text-slate-800">Add Available Slot</span>}
        open={addModalOpen}
        onCancel={() => {
          if (!isCreating && !isSubmitting) {
            setAddModalOpen(false);
            form.resetFields();
          }
        }}
        closable={!isCreating && !isSubmitting}
        maskClosable={!isCreating && !isSubmitting}
        footer={null}
        destroyOnClose
        centered
        className="modal-custom"
      >
        <Form form={form} layout="vertical" onFinish={handleAddSlotSubmit} className="pt-4 space-y-4">
          <Form.Item name="date" label={<span className="font-semibold text-slate-700">Date</span>} rules={[{ required: true, message: "Please select date" }]}>
            <DatePicker className="w-full h-11 rounded-xl" format="MMMM DD, YYYY" disabled={isCreating || isSubmitting} />
          </Form.Item>
          <Form.Item name="times" label={<span className="font-semibold text-slate-700">Start Times</span>} rules={[{ required: true, message: "Please select at least one time slot" }]}>
            <Select
              mode="multiple"
              placeholder="Select time slots"
              className="w-full min-h-11 rounded-xl select-custom-height"
              options={TIME_OPTIONS.map((time) => ({ label: time, value: time }))}
              disabled={isCreating || isSubmitting}
              allowClear
            />
          </Form.Item>

          <div className="flex justify-end gap-3 pt-2">
            <Button
              onClick={() => {
                setAddModalOpen(false);
                form.resetFields();
              }}
              className="h-11 rounded-xl px-5 font-semibold text-slate-500 bg-slate-100 hover:text-slate-700 border-none"
              disabled={isCreating || isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={isCreating || isSubmitting}
              className="h-11 rounded-xl px-5 font-semibold bg-primary! text-white! hover:bg-primary-dark! border-none shadow-none"
            >
              Save
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}

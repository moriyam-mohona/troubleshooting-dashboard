"use client";

import React, { useState, useEffect } from "react";
import dayjs from "dayjs";
import weekOfYear from "dayjs/plugin/weekOfYear";
import { LeftOutlined, RightOutlined } from "@ant-design/icons";
import { Spin } from "antd";
import { useGetAvailableScheduleQuery } from "@/redux/features/schedule/scheduleApi";

dayjs.extend(weekOfYear);

interface SessionEvent {
  id: string;
  clientName: string;
  type: string;
  date: string; // YYYY-MM-DD
  hour: number; // 6 to 20
  colorClass: string;
}

interface CalendarViewProps {
  selectedDate: dayjs.Dayjs;
  onSelectDate: (date: dayjs.Dayjs) => void;
  availability: Record<string, { available: boolean; slots: string[] }>;
}

const getColorClass = (type: string) => {
  const t = type.toLowerCase();
  if (t.includes("agility")) return "bg-[#22C55E] text-white border-[#1ea850]";
  if (t.includes("jumping")) return "bg-[#F59E0B] text-white border-[#d97706]";
  if (t.includes("speed")) return "bg-[#2563EB] text-white border-[#1d4ed8]";
  if (t.includes("running")) return "bg-[#8B5CF6] text-white border-[#7c3aed]";
  if (t.includes("power")) return "bg-[#EF4444] text-white border-[#dc2626]";
  return "bg-[#2563EB] text-white border-[#1d4ed8]";
};

const HOURS = Array.from({ length: 24 }).map((_, i) => i); // 24 hours (0 to 23)

const formatHourLabel = (h: number) => {
  if (h === 0) return "12AM";
  if (h === 12) return "12PM";
  if (h > 12) return `${h - 12}PM`;
  return `${h}AM`;
};

// Parses slots like "9:00-10:00 AM", "11:00 AM-12:00 PM" to get start hour
const parseSlotStartHour = (slot: string): number => {
  try {
    const match = slot.match(/^(\d+):(\d+)\s*(AM|PM)?/i);
    if (!match) return -1;
    let hr = parseInt(match[1], 10);
    const ampm = match[3] ? match[3].toUpperCase() : null;

    const finalAmpm = ampm || (slot.toUpperCase().includes("PM") ? "PM" : "AM");

    if (finalAmpm === "PM" && hr !== 12) hr += 12;
    if (finalAmpm === "AM" && hr === 12) hr = 0;
    return hr;
  } catch (e) {
    return -1;
  }
};

export default function CalendarView({
  selectedDate,
  onSelectDate,
  availability,
}: CalendarViewProps) {
  const queryParams = {
    year: String(selectedDate.year()),
    week: String(selectedDate.week()),
  };
  const { data: scheduleData, isFetching } = useGetAvailableScheduleQuery(queryParams);

  // Helper to find Monday of the week containing date
  const getMondayOfWeek = (date: dayjs.Dayjs) => {
    const day = date.day();
    const diff = day === 0 ? -6 : 1 - day; // adjust when day is sunday (0)
    return date.add(diff, "day").startOf("day");
  };

  const [weekStart, setWeekStart] = useState<dayjs.Dayjs>(getMondayOfWeek(selectedDate));

  // Update weekStart if the selected date changes to a date in a different week
  useEffect(() => {
    const selectedMon = getMondayOfWeek(selectedDate);
    if (!selectedMon.isSame(weekStart, "day")) {
      setWeekStart(selectedMon);
    }
  }, [selectedDate]);

  const handlePrevWeek = () => {
    const newDate = selectedDate.subtract(1, "week");
    onSelectDate(newDate);
    setWeekStart(getMondayOfWeek(newDate));
  };

  const handleNextWeek = () => {
    const newDate = selectedDate.add(1, "week");
    onSelectDate(newDate);
    setWeekStart(getMondayOfWeek(newDate));
  };

  const handleToday = () => {
    const today = dayjs();
    onSelectDate(today);
    setWeekStart(getMondayOfWeek(today));
  };

  // Generate 7 days for the current week grid (Monday to Sunday)
  const weekDays = Array.from({ length: 7 }).map((_, i) => {
    return weekStart.add(i, "day");
  });

  const getWeekRangeLabel = (start: dayjs.Dayjs) => {
    const end = start.add(6, "day");
    if (start.year() !== end.year()) {
      return `${start.format("MMM D, YYYY")} - ${end.format("MMM D, YYYY")}`;
    }
    if (start.month() !== end.month()) {
      return `${start.format("MMM D")} - ${end.format("MMM D, YYYY")}`;
    }
    return `${start.format("MMM D")} - ${end.format("D, YYYY")}`;
  };

  const weekLabel = `Week of ${getWeekRangeLabel(weekStart)}`;

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col">
      {/* Calendar Header / Controls */}
      <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4 shrink-0 bg-slate-50/50">
        <div className="flex items-center gap-2">
          {/* Navigation buttons */}
          <button
            onClick={handlePrevWeek}
            type="button"
            className="w-8 h-8 rounded-full border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 active:scale-95 transition-all text-xs text-slate-600 flex items-center justify-center cursor-pointer shadow-sm"
          >
            <LeftOutlined />
          </button>

          <span className="font-bold text-slate-800 text-sm sm:text-base px-2">
            {weekLabel}
          </span>

          {isFetching && <Spin size="small" className="ml-1" />}

          <button
            onClick={handleNextWeek}
            type="button"
            className="w-8 h-8 rounded-full border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 active:scale-95 transition-all text-xs text-slate-600 flex items-center justify-center cursor-pointer shadow-sm"
          >
            <RightOutlined />
          </button>
        </div>

        <button
          onClick={handleToday}
          type="button"
          className="px-4 py-1.5 rounded-full border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 active:scale-95 transition-all text-xs font-bold text-slate-600 cursor-pointer shadow-sm"
        >
          Today
        </button>
      </div>

      {/* Grid view wrapper */}
      <div className="flex-1 overflow-x-auto min-h-[500px]">
        <table className="w-full min-w-[800px] border-collapse table-fixed">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/20">
              {/* Corner spacer */}
              <th className="w-20 p-3 border-r border-slate-100 font-semibold text-xs text-slate-400 text-right uppercase tracking-wider">
                Time
              </th>

              {/* Day Headers */}
              {weekDays.map((day, idx) => {
                const isSelected = day.isSame(selectedDate, "day");
                const isToday = day.isSame(dayjs(), "day");
                return (
                  <th
                    key={idx}
                    onClick={() => onSelectDate(day)}
                    className={`p-3 border-r border-slate-100 font-medium text-center cursor-pointer transition-colors relative select-none ${isSelected ? "bg-blue-50/20" : "hover:bg-slate-50/30"
                      }`}
                  >
                    <div className="flex flex-col items-center justify-center gap-1">
                      <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">
                        {day.format("ddd")}
                      </span>
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-[15px] transition-all ${isSelected
                          ? "bg-[#2686C3] text-white! shadow-sm scale-105"
                          : isToday
                            ? "border-2 border-[#2686C3] text-[#2686C3]"
                            : "text-slate-800"
                          }`}
                      >
                        {day.format("D")}
                      </div>
                    </div>
                    {isSelected && (
                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#2686C3]" />
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {HOURS.map((hour) => (
              <tr key={hour} className="border-b border-slate-100 group">
                {/* Time cell */}
                <td className="p-3 border-r border-slate-100 text-right font-bold text-[11px] text-slate-400 tracking-wider align-middle select-none bg-slate-50/10">
                  {formatHourLabel(hour)}
                </td>

                {/* Day Grid cells */}
                {weekDays.map((day, dIdx) => {
                  const dateStr = day.format("YYYY-MM-DD");
                  const isSelected = day.isSame(selectedDate, "day");

                  // Find slot item matching date and hour from the fetched API data
                  const slotItem = (scheduleData?.data || []).find((slot: any) => {
                    const slotDateStr = dayjs(slot.date).format("YYYY-MM-DD");
                    return slotDateStr === dateStr && parseSlotStartHour(slot.startTime) === hour;
                  });

                  // If slot exists and is booked, construct the session object dynamically
                  let session = null;
                  if (slotItem?.isBooked) {
                    const booking = slotItem.bookings?.[0];
                    const clientName = booking?.user?.name || "Client";
                    const type = booking?.service?.name || booking?.service?.type || "Session";
                    session = {
                      id: slotItem.id || slotItem._id,
                      clientName,
                      type,
                      colorClass: getColorClass(type),
                    };
                  }

                  // Check if this hour matches an available slot
                  const dayAvailability = availability[dateStr];
                  const fallbackAvailable =
                    dayAvailability?.available &&
                    dayAvailability.slots.some((s) => parseSlotStartHour(s) === hour);

                  const isAvailableHour = slotItem
                    ? (!slotItem.isBooked && slotItem.isActive)
                    : fallbackAvailable;

                  return (
                    <td
                      key={dIdx}
                      onClick={() => onSelectDate(day)}
                      className={`p-1.5 border-r border-slate-100 min-h-[70px] h-[76px] relative cursor-pointer transition-colors ${isSelected ? "bg-blue-50/10" : "group-hover:bg-slate-50/10"
                        }`}
                    >
                      {session ? (
                        // Render Booked Session
                        <div
                          className={`w-full h-full rounded-xl p-2.5 flex flex-col justify-center border-l-4 border-primary shadow-sm select-none bg-primary/70!`}
                        >
                          <span className="font-bold text-[13px] leading-tight truncate text-white!">
                            {session.clientName}
                          </span>
                          <span className="text-[10px] opacity-90 mt-0.5 font-semibold tracking-wide uppercase text-white!">
                            {session.type}
                          </span>
                        </div>
                      ) : isAvailableHour ? (
                        // Render Available slot overlay
                        <div className="w-full h-full rounded-xl bg-[#E4F5FF]/50 border border-dashed border-[#2686C3]/40 p-2 flex items-center justify-center select-none hover:bg-[#E4F5FF]/70 transition-colors">
                          <span className="text-[10px] font-bold text-[#2686C3] uppercase tracking-wider">
                            Available Slot
                          </span>
                        </div>
                      ) : null}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

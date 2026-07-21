"use client";

import React, { useState, useEffect, useRef } from "react";
import dayjs from "dayjs";
import { PlusOutlined, CloseOutlined, CalendarOutlined } from "@ant-design/icons";
import { DatePicker } from "antd";

interface AvailabilityFormProps {
  selectedDate: dayjs.Dayjs;
  availability: Record<string, { available: boolean; slots: string[] }>;
  onSave: (dateStr: string, available: boolean, slots: string[]) => void;
  onSelectDate: (date: dayjs.Dayjs) => void;
}

const ALL_POSSIBLE_SLOTS = [
  "12:00-1:00 AM",
  "1:00-2:00 AM",
  "2:00-3:00 AM",
  "3:00-4:00 AM",
  "4:00-5:05 AM", // let's make it consistent
  "5:00-6:00 AM",
  "6:00-7:00 AM",
  "7:00-8:00 AM",
  "8:00-9:00 AM",
  "9:00-10:00 AM",
  "10:00-11:00 AM",
  "11:00 AM-12:00 PM",
  "12:00-1:00 PM",
  "1:00-2:00 PM",
  "2:00-3:00 PM",
  "3:00-4:00 PM",
  "4:00-5:00 PM",
  "5:00-6:00 PM",
  "6:00-7:00 PM",
  "7:00-8:00 PM",
  "8:00-9:00 PM",
  "9:00-10:00 PM",
  "10:00-11:00 PM",
  "11:00 PM-12:00 AM",
];

// Clean up "4:00-5:05 AM" typo to "4:00-5:00 AM"
ALL_POSSIBLE_SLOTS[4] = "4:00-5:00 AM";

export default function AvailabilityForm({
  selectedDate,
  availability,
  onSave,
  onSelectDate,
}: AvailabilityFormProps) {
  const dateKey = selectedDate.format("YYYY-MM-DD");
  const dayData = availability[dateKey] || { available: false, slots: [] };

  const [isAvailable, setIsAvailable] = useState(dayData.available);
  const [slots, setSlots] = useState<string[]>(dayData.slots);
  const [showDropdown, setShowDropdown] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Sync state with selectedDate / availability changes
  useEffect(() => {
    const freshData = availability[dateKey] || { available: false, slots: [] };
    setIsAvailable(freshData.available);
    setSlots(freshData.slots);
    setShowDropdown(false);
  }, [dateKey, availability]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleToggle = () => {
    const nextState = !isAvailable;
    setIsAvailable(nextState);
    if (!nextState) {
      // Clear slots if marked unavailable
      setSlots([]);
    } else {
      // Provide default slots when turning on if empty
      if (slots.length === 0) {
        setSlots(["9:00-10:00 AM"]);
      }
    }
  };

  const handleRemoveSlot = (slotToRemove: string) => {
    setSlots(slots.filter((s) => s !== slotToRemove));
  };

  const handleAddSlot = (newSlot: string) => {
    if (!slots.includes(newSlot)) {
      // Sort slots chronologically based on their index in ALL_POSSIBLE_SLOTS
      const updated = [...slots, newSlot].sort((a, b) => {
        return ALL_POSSIBLE_SLOTS.indexOf(a) - ALL_POSSIBLE_SLOTS.indexOf(b);
      });
      setSlots(updated);
    }
    setShowDropdown(false);
  };

  const handleSave = () => {
    onSave(dateKey, isAvailable, slots);
  };

  const formattedDate = selectedDate.format("MMM DD, YYYY").toLowerCase();

  // Filter out slots that are already selected
  const availableOptions = ALL_POSSIBLE_SLOTS.filter((s) => !slots.includes(s));

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col gap-6 relative">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-lg font-bold text-slate-800 m-0">Set Your Availability</h3>
          <p className="text-sm text-slate-400 m-0 mt-1">
            Choose which days and times clients can request sessions.
          </p>
        </div>
        <div className="relative">
          <button
            onClick={() => setPickerOpen(true)}
            type="button"
            className="text-slate-400 hover:text-[#2686C3] hover:bg-slate-50 text-xl p-2 bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-center cursor-pointer transition-all shadow-sm"
            title="Choose a date"
          >
            <CalendarOutlined />
          </button>
          
          <div className="absolute top-0 right-0 opacity-0 pointer-events-none w-0 h-0 overflow-hidden">
            <DatePicker
              open={pickerOpen}
              onOpenChange={setPickerOpen}
              value={selectedDate}
              onChange={(date) => {
                if (date) {
                  onSelectDate(date);
                }
                setPickerOpen(false);
              }}
            />
          </div>
        </div>
      </div>

      {/* Row Controls */}
      <div className="flex flex-col gap-5">
        {/* Available Row */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 py-2 border-b border-slate-50">
          <span className="text-sm font-bold text-slate-600 min-w-[100px] capitalize">
            {formattedDate}
          </span>

          <div className="flex items-center gap-3">
            {/* Toggle Switch */}
            <button
              onClick={handleToggle}
              type="button"
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                isAvailable ? "bg-[#2686C3]" : "bg-slate-300"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  isAvailable ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {/* Slots tags or Unavailable label */}
          {isAvailable ? (
            <div className="flex flex-wrap items-center gap-2">
              {slots.map((slot) => (
                <div
                  key={slot}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-600 shadow-sm"
                >
                  <span>{slot}</span>
                  <button
                    onClick={() => handleRemoveSlot(slot)}
                    type="button"
                    className="text-slate-400 hover:text-red-500 transition-colors flex items-center justify-center text-[10px]"
                  >
                    <CloseOutlined />
                  </button>
                </div>
              ))}

              {/* Add Slot Button & Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  type="button"
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#2686C3] hover:bg-[#1a70a8] active:scale-95 text-xs font-bold text-white transition-all shadow-sm"
                >
                  <PlusOutlined /> Add Slot
                </button>

                {showDropdown && (
                  <div className="absolute left-0 mt-2 w-56 max-h-60 overflow-y-auto bg-white border border-slate-150 rounded-xl shadow-xl z-50 p-1 animate-in fade-in slide-in-from-top-2 duration-150">
                    {availableOptions.length > 0 ? (
                      availableOptions.map((opt) => (
                        <button
                          key={opt}
                          onClick={() => handleAddSlot(opt)}
                          type="button"
                          className="w-full text-left px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
                        >
                          {opt}
                        </button>
                      ))
                    ) : (
                      <span className="block px-3 py-2 text-xs font-medium text-slate-400">
                        No more slots available
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <span className="text-sm font-semibold text-slate-400">Unavailable</span>
          )}
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end mt-2">
        <button
          onClick={handleSave}
          type="button"
          className="px-6 py-2.5 bg-[#2686C3] hover:bg-[#1a70a8] active:scale-95 text-sm font-bold text-white rounded-xl transition-all shadow-sm flex items-center gap-2"
        >
          Save Availability
        </button>
      </div>
    </div>
  );
}

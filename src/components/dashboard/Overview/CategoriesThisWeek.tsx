"use client";

import React from "react";

interface CategoryStat {
  name: string;
  value: number;
}

const categoryStats: CategoryStat[] = [
  { name: "Dispenser Has No Flow", value: 40 },
  { name: "Probe Out Alarm", value: 30 },
  { name: "Exterior", value: 20 },
  { name: "Others", value: 10 },
];

export default function CategoriesThisWeek() {
  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.01)] flex flex-col justify-between h-full">
      {/* Header section */}
      <div className="mb-6">
        <h2 className="text-lg font-bold text-slate-800 m-0 leading-tight">
          Most Used Categories This Week
        </h2>
        <p className="text-xs text-slate-400 font-medium m-0 mt-1">
          Ranked by users opens across all sites.
        </p>
      </div>

      {/* Progress Bars section */}
      <div className="space-y-5 flex-1 flex flex-col justify-center">
        {categoryStats.map((item, index) => (
          <div key={index} className="space-y-2">
            <div className="flex justify-between items-center text-sm font-semibold">
              <span className="text-slate-600 font-medium">{item.name}</span>
              <span className="text-[#E8771A] font-bold">{item.value}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-[#E8771A] h-1.5 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${item.value}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

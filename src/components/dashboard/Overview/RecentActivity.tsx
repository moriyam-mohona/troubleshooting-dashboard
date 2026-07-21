"use client";

import React from "react";
import { FileTextOutlined } from "@ant-design/icons";

interface ActivityItem {
  id: string;
  user: string;
  category: string;
  time: string;
}

const dummyActivities: ActivityItem[] = Array(3)
  .fill({
    user: "John Delgado",
    category: "Probe Out Alarm",
    time: "3h ago",
  })
  .map((item, index) => ({
    ...item,
    id: index.toString(),
  }));

export default function RecentActivity() {
  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.01)] flex flex-col justify-between h-full">
      {/* Header section */}
      <div className="mb-5">
        <h2 className="text-lg font-bold text-slate-800 m-0 leading-tight">
          Recent Activity
        </h2>
        <p className="text-xs text-slate-400 font-medium m-0 mt-1">
          User submissions.
        </p>
      </div>

      {/* Activity List */}
      <div className="space-y-4 flex-1 flex flex-col justify-center">
        {dummyActivities.map((activity) => (
          <div
            key={activity.id}
            className="border border-slate-200/60 rounded-2xl p-4 flex items-center gap-4 bg-white transition-all hover:shadow-[0_2px_12px_rgba(0,0,0,0.02)]"
          >
            <div className="w-12 h-12 rounded-full bg-secondary/10 text-xl text-secondary flex items-center justify-center shrink-0">
              <FileTextOutlined />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-600 m-0 leading-snug">
                New question submitted by{" "}
                <span className="font-semibold text-slate-800">{activity.user}</span> on{" "}
                <span className="text-slate-800 font-medium">'{activity.category}'</span>
              </p>
              <span className="text-xs text-slate-400 mt-1 block">{activity.time}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

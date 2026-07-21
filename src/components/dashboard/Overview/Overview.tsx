"use client";

import OverviewCards from "./OverviewCards";

export default function Overview() {

  return (
    <div className="p-6 space-y-8">
      {/* Metric Cards Row matching the custom design exactly */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
        <OverviewCards />
      </div>
    </div>
  );
}

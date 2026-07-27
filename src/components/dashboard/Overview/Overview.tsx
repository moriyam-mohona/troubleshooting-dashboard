"use client";

import OverviewCards from "./OverviewCards";
import RecentJoined from "./RecentJoined";
// import CategoriesThisWeek from "./CategoriesThisWeek";
import RecentActivity from "./RecentActivity";

export default function Overview() {
  return (
    <div className="p-6 space-y-8">
      {/* Metric Cards Row matching the custom design exactly */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
        <OverviewCards />
      </div>

      {/* Recent Joined Table */}
      <div>
        <RecentJoined />
      </div>

      {/* Two Columns Grid: Categories + Activity */}
      <div>
        <RecentActivity />
      </div>
      {/* <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <CategoriesThisWeek />
        </div>
        <div>
          <RecentActivity />
        </div>
      </div> */}
    </div>
  );
}

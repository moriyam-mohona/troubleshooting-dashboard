"use client";

import React from "react";
import { Skeleton } from "antd";
import { useGetMostUsedCategoriesQuery } from "@/redux/features/admin/adminApi";

interface CategoryStat {
  id?: string | number;
  name: string;
  value: number;
}

interface MostUsedCategoryResponseItem {
  id?: string | number;
  title?: string;
  count?: number | string;
  percentage?: number | string;
}

const fallbackCategoryStats: CategoryStat[] = [
  { name: "Dispenser Has No Flow", value: 40 },
  { name: "Probe Out Alarm", value: 30 },
  { name: "Exterior", value: 20 },
  { name: "Others", value: 10 },
];

const clampPercentage = (value: number) => Math.max(0, Math.min(100, value));

export default function CategoriesThisWeek() {
  const { data: response, isLoading } =
    useGetMostUsedCategoriesQuery(undefined);

  const rawCategories = response?.data?.categories ?? [];
  const categoryStats: CategoryStat[] =
    Array.isArray(rawCategories) && rawCategories.length > 0
      ? rawCategories.map(
          (item: MostUsedCategoryResponseItem, index: number) => ({
            id: item.id ?? `${item.title ?? "category"}-${index}`,
            name: item.title ?? "Unnamed category",
            value: Number(item.percentage ?? item.count ?? 0),
          }),
        )
      : fallbackCategoryStats;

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
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="space-y-2">
                <Skeleton.Input active className="w-full h-4" block />
                <Skeleton.Input active className="w-full h-1.5" block />
              </div>
            ))}
          </div>
        ) : categoryStats.length > 0 ? (
          categoryStats.map((item) => {
            const width = clampPercentage(item.value);

            return (
              <div key={item.id ?? item.name} className="space-y-2">
                <div className="flex justify-between items-center text-sm font-semibold">
                  <span className="text-slate-600 font-medium">
                    {item.name}
                  </span>
                  <span className="text-secondary font-bold">{width}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-secondary h-1.5 rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${width}%` }}
                  />
                </div>
              </div>
            );
          })
        ) : (
          <div className="py-8 text-center text-xs text-slate-400">
            No category usage data found.
          </div>
        )}
      </div>
    </div>
  );
}

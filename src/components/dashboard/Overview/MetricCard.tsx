"use client";

import React from "react";
import { Card } from "antd";

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
}

export default function MetricCard({ title, value, icon }: MetricCardProps) {
  return (
    <Card
      bordered={true}
      className="shadow-sm border-primary! hover:border-primary/60! transition-all rounded-2xl bg-white h-full"
      bodyStyle={{ padding: "30px 24px" }}
    >
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center gap-2 text-slate-500 text-base! font-medium">
          <span className="text-primary text-base! flex items-center">{icon}</span>
          <span>{title}</span>
        </div>
        <div className="text-3xl font-bold text-slate-800 leading-none">
          {value}
        </div>
      </div>
    </Card>
  );
}

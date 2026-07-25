"use client";

import {
    UnorderedListOutlined,
    ApartmentOutlined,
    FileTextOutlined,
    TeamOutlined,
} from "@ant-design/icons";
import { Skeleton } from "antd";
import { useGetDashboardSummeryQuery } from "@/redux/features/admin/adminApi";

export default function OverviewCards() {
    const { data: response, isLoading } = useGetDashboardSummeryQuery(undefined);
    const summaryData = response?.data;

    const categories = summaryData?.categories;
    const subcategories = summaryData?.subcategories;
    const userQueries = summaryData?.userQueries;
    const users = summaryData?.users;

    const formatTrend = (diff?: number) => {
        if (diff === undefined || diff === null) return "0";
        return diff >= 0 ? `↑ ${diff}` : `↓ ${Math.abs(diff)}`;
    };

    const cardData = [
        {
            title: "TOTAL CATEGORY",
            value: categories?.total ?? 0,
            icon: <UnorderedListOutlined />,
            trend: formatTrend(categories?.difference),
            trendText: categories?.label ?? "vs last month",
        },
        {
            title: "TOTAL SUB CATEGORY",
            value: subcategories?.total ?? 0,
            icon: <ApartmentOutlined />,
            trend: formatTrend(subcategories?.difference),
            trendText: subcategories?.label ?? "vs last month",
        },
        {
            title: "TOTAL USER QUERIES",
            value: userQueries?.total ?? 0,
            icon: <FileTextOutlined />,
            trend: formatTrend(userQueries?.difference),
            trendText: userQueries?.label ?? "this week",
        },
        {
            title: "TOTAL USERS",
            value: users?.total ?? 0,
            icon: <TeamOutlined />,
            trend: formatTrend(users?.difference),
            trendText: users?.label ?? "this week",
        },
    ];

    if (isLoading) {
        return (
            <>
                {[1, 2, 3, 4].map((i) => (
                    <div
                        key={i}
                        className="bg-white rounded-2xl p-6 border border-slate-100 flex flex-col justify-between h-44 shadow-[0_4px_20px_rgba(0,0,0,0.02)]"
                    >
                        <Skeleton active paragraph={{ rows: 2 }} title={true} />
                    </div>
                ))}
            </>
        );
    }

    return (
        <>
            {cardData.map((card, index) => (
                <div
                    key={index}
                    className="bg-white rounded-2xl p-6 border border-slate-100 flex flex-col justify-between h-44 shadow-[0_4px_20px_rgba(0,0,0,0.02)]"
                >
                    {/* Top Row */}
                    <div className="flex justify-between items-start">
                        <div>
                            <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase block">
                                {card.title}
                            </span>
                            <span className="text-[38px] font-bold text-slate-900 leading-none mt-2 block">
                                {card.value}
                            </span>
                        </div>
                        {/* Icon Container */}
                        <div className="w-12 h-12 rounded-full bg-secondary/10 text-xl text-secondary flex items-center justify-center shrink-0">
                            {card.icon}
                        </div>
                    </div>

                    {/* Bottom Row */}
                    <div className="flex items-center mt-auto">
                        <span className="bg-[#E6F7ED] text-[#10B981] px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide flex items-center gap-0.5">
                            {card.trend}
                        </span>
                        {card.trendText && (
                            <span className="text-slate-400 text-sm ml-2 font-medium">
                                {card.trendText}
                            </span>
                        )}
                    </div>
                </div>
            ))}
        </>
    );
}


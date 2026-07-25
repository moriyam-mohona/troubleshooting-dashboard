"use client";

import React, { useState, useEffect, useRef } from "react";
import { FileTextOutlined } from "@ant-design/icons";
import { Skeleton, Spin } from "antd";
import { useGetRecentActivitiesQuery } from "@/redux/features/admin/adminApi";

interface ActivityUser {
    id: string;
    name: string;
    email: string;
}

interface ActivitySubcategory {
    id: string;
    title: string;
    category?: {
        id: string;
        title: string;
    };
}

interface ActivityItem {
    id: string;
    type: string;
    title: string;
    subtitle?: string;
    createdAt: string;
    timeAgo?: string;
    user?: ActivityUser;
    subcategory?: ActivitySubcategory;
    supportMessage?: string | null;
}

export default function RecentActivity() {
    const [cursor, setCursor] = useState<string | undefined>(undefined);
    const [allActivities, setAllActivities] = useState<ActivityItem[]>([]);
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    const queryParams: { limit: number; cursor?: string } = { limit: 3 };
    if (cursor) {
        queryParams.cursor = cursor;
    }

    const { data: response, isLoading, isFetching } = useGetRecentActivitiesQuery(queryParams);

    const meta = response?.data?.meta;

    // Append newly fetched items to accumulated list
    useEffect(() => {
        if (response?.data?.data) {
            const fetchedList: ActivityItem[] = response.data.data;
            if (!cursor) {
                setAllActivities(fetchedList);
            } else {
                setAllActivities((prev) => {
                    const existingIds = new Set(prev.map((item) => item.id));
                    const uniqueNew = fetchedList.filter((item) => !existingIds.has(item.id));
                    return [...prev, ...uniqueNew];
                });
            }
        }
    }, [response, cursor]);

    // Auto-fetch next cursor batch if current list content does not fill the container height
    useEffect(() => {
        if (!isFetching && meta?.hasNextPage && meta?.nextCursor && allActivities.length > 0) {
            const container = scrollContainerRef.current;
            if (container && container.scrollHeight <= container.clientHeight + 10) {
                setCursor(meta.nextCursor);
            }
        }
    }, [allActivities, isFetching, meta]);

    // Trigger next page cursor when scrolling near bottom
    const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
        const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
        if (
            scrollHeight - scrollTop - clientHeight < 40 &&
            meta?.hasNextPage &&
            meta?.nextCursor &&
            !isFetching
        ) {
            setCursor(meta.nextCursor);
        }
    };

    return (
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.01)] flex flex-col justify-between h-full">
            {/* Header section */}
            <div className="mb-4 flex justify-between items-start">
                <div>
                    <h2 className="text-lg font-bold text-slate-800 m-0 leading-tight">
                        Recent Activity
                    </h2>
                    <p className="text-xs text-slate-400 font-medium m-0 mt-1">
                        User submissions.
                    </p>
                </div>
            </div>

            {/* Fixed Height Scrollable Activity List */}
            <div
                ref={scrollContainerRef}
                onScroll={handleScroll}
                className="h-[320px] overflow-y-auto space-y-4 pr-1 custom-scrollbar"
            >
                {isLoading && allActivities.length === 0 ? (
                    <div className="space-y-3">
                        {[1, 2, 3].map((i) => (
                            <div
                                key={i}
                                className="border border-slate-200/60 rounded-2xl p-4 bg-white"
                            >
                                <Skeleton active avatar paragraph={{ rows: 1 }} />
                            </div>
                        ))}
                    </div>
                ) : allActivities.length === 0 ? (
                    <div className="text-center py-8 text-xs text-slate-400">
                        No recent activity found.
                    </div>
                ) : (
                    <>
                        {allActivities.map((activity) => {
                            const userName = activity.user?.name;
                            const subcategoryTitle = activity.subcategory?.title;

                            return (
                                <div
                                    key={activity.id}
                                    className="border border-slate-200/60 rounded-2xl p-4 flex items-center gap-4 bg-white transition-all hover:shadow-[0_2px_12px_rgba(0,0,0,0.02)]"
                                >
                                    <div className="w-12 h-12 rounded-full bg-secondary/10 text-xl text-secondary flex items-center justify-center shrink-0">
                                        <FileTextOutlined />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-slate-600 m-0 leading-snug">
                                            {userName && subcategoryTitle ? (
                                                <>
                                                    New question submitted by{" "}
                                                    <span className="font-semibold text-slate-800">
                                                        {userName}
                                                    </span>{" "}
                                                    on{" "}
                                                    <span className="text-slate-800 font-medium">
                                                        &apos;{subcategoryTitle}&apos;
                                                    </span>
                                                </>
                                            ) : (
                                                activity.title
                                            )}
                                        </p>
                                        <span className="text-xs text-slate-400 mt-1 block">
                                            {activity.timeAgo ||
                                                (activity.createdAt
                                                    ? new Date(activity.createdAt).toLocaleDateString()
                                                    : "")}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}

                        {/* Loader at bottom while fetching next page */}
                        {isFetching && (
                            <div className="text-center py-3">
                                <Spin size="small" />
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}




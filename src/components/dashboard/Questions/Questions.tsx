"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Input, Pagination, Spin, message, Image } from "antd";
import { SearchOutlined, SendOutlined, PictureOutlined } from "@ant-design/icons";
import {
    useGetAllUserQuestionsQuery,
    useSendReplyMutation,
} from "@/redux/features/userQuestion/userQuestionApi";
import { useDebounce } from "@/hooks/useDebounce";

interface IUserQuestion {
    id: string;
    description: string;
    image: string | null;
    status: "PENDING" | "ANSWERED" | string;
    adminReply: string | null;
    repliedAt: string | null;
    createdAt: string;
    updatedAt: string;
    user: {
        id: string;
        name: string;
        email: string;
    } | null;
    subcategory: {
        title: string;
    } | null;
}

const getInitials = (name?: string) => {
    if (!name) return "U";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
        return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
};

const formatTime = (isoString?: string) => {
    if (!isoString) return "";
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return "";
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInDays < 7) return `${diffInDays}d ago`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

const getImageUrl = (path: string | null) => {
    if (!path) return null;
    if (path.startsWith("http://") || path.startsWith("https://")) return path;
    const baseUrl = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/api\/v1\/?$/, "");
    return `${baseUrl}${path.startsWith("/") ? "" : "/"}${path}`;
};

export default function Questions() {
    const [searchQuery, setSearchQuery] = useState("");
    const debouncedSearchTerm = useDebounce(searchQuery, 500);

    const [activeTab, setActiveTab] = useState<"All" | "Pending" | "Answerd">("All");
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);

    const [selectedQuestion, setSelectedQuestion] = useState<IUserQuestion | null>(null);
    const [replyText, setReplyText] = useState("");

    // Reset page to 1 on search or tab change
    useEffect(() => {
        setPage(1);
    }, [debouncedSearchTerm, activeTab]);

    // Build status query param
    const statusParam = useMemo(() => {
        if (activeTab === "Pending") return "PENDING";
        if (activeTab === "Answerd") return "ANSWERED";
        return undefined;
    }, [activeTab]);

    // Query questions from API
    const { data: questionsResponse, isLoading, isFetching } = useGetAllUserQuestionsQuery({
        page,
        limit,
        searchTerm: debouncedSearchTerm || undefined,
        status: statusParam,
    });

    const questionsList: IUserQuestion[] = questionsResponse?.data || [];
    const meta = questionsResponse?.meta;

    // Mutation for sending reply
    const [sendReply, { isLoading: isSending }] = useSendReplyMutation();

    // Keep selectedQuestion in sync with updated list data
    useEffect(() => {
        if (selectedQuestion) {
            const updatedItem = questionsList.find((q) => q.id === selectedQuestion.id);
            if (updatedItem) {
                setSelectedQuestion(updatedItem);
            }
        }
    }, [questionsList]);

    const handleSelectQuestion = (q: IUserQuestion) => {
        setSelectedQuestion(q);
        setReplyText(q.adminReply || "");
    };

    const handleSendReply = async () => {
        if (!selectedQuestion) return;
        if (!replyText.trim()) {
            message.warning("Please type a response before sending.");
            return;
        }

        try {
            await sendReply({
                questionId: selectedQuestion.id,
                data: {
                    adminReply: replyText.trim(),
                },
            }).unwrap();

            message.success("Reply sent successfully!");
        } catch (error: any) {
            message.error(error?.data?.message || "Failed to send reply. Please try again.");
        }
    };

    return (
        <div className="p-6 space-y-6">
            {/* Search & Filter Header Row */}
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.01)] flex flex-wrap gap-4 items-center justify-between">
                {/* Search */}
                <Input
                    placeholder="Search by name, email or question..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    prefix={<SearchOutlined className="text-slate-400 mr-2 text-lg" />}
                    className="w-full sm:w-80 h-10 rounded-xl bg-slate-50 border-slate-200 focus:border-[#1B772B] focus:bg-white transition-all text-sm"
                    style={{
                        background: "#F8FAFC",
                        border: "1px solid #E2E8F0",
                        padding: "4px 12px",
                        borderRadius: "8px",
                    }}
                />

                {/* Filters */}
                <div className="flex gap-2 bg-slate-50 p-1 rounded-xl border border-slate-100">
                    {(["All", "Pending", "Answerd"] as const).map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all border-none ${
                                activeTab === tab
                                    ? "bg-white text-slate-800 shadow-[0_2px_8px_rgba(0,0,0,0.05)] font-bold"
                                    : "bg-transparent text-slate-400 hover:text-slate-600"
                            }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Split Content */}
            <div
                className={`grid grid-cols-1 ${
                    selectedQuestion ? "lg:grid-cols-2" : "lg:grid-cols-1"
                } gap-6`}
            >
                {/* Left Section - Question List */}
                <div className={`${selectedQuestion ? "lg:col-span-1" : "w-full"} space-y-4`}>
                    {isLoading || isFetching ? (
                        <div className="bg-white rounded-2xl p-12 border border-slate-100 flex flex-col items-center justify-center min-h-[300px]">
                            <Spin size="large" />
                            <span className="text-slate-400 text-sm mt-4">Loading questions...</span>
                        </div>
                    ) : questionsList.length === 0 ? (
                        <div className="bg-white rounded-2xl p-10 border border-slate-100 text-center text-slate-400">
                            No questions found.
                        </div>
                    ) : (
                        <>
                            {questionsList.map((q) => {
                                const isPending = q.status === "PENDING";
                                return (
                                    <div
                                        key={q.id}
                                        onClick={() => handleSelectQuestion(q)}
                                        className={`bg-white rounded-2xl p-5 border cursor-pointer transition-all flex flex-col justify-between hover:shadow-[0_4px_20px_rgba(0,0,0,0.02)] ${
                                            selectedQuestion?.id === q.id
                                                ? "border-[#1B772B] shadow-[0_4px_16px_rgba(27,119,43,0.04)]"
                                                : "border-slate-100"
                                        }`}
                                    >
                                        {/* Header */}
                                        <div className="flex justify-between items-center">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-[#FFF3EB] text-[#E8771A] flex items-center justify-center font-bold text-sm shrink-0">
                                                    {getInitials(q.user?.name)}
                                                </div>
                                                <div>
                                                    <span className="font-bold text-slate-800 text-sm sm:text-base block">
                                                        {q.user?.name || "User"}
                                                    </span>
                                                    <span className="text-xs text-slate-400 block sm:hidden">
                                                        {q.user?.email || "N/A"}
                                                    </span>
                                                </div>
                                            </div>
                                            <span
                                                className={`text-[10px] font-bold px-3 py-1 rounded-full ${
                                                    isPending
                                                        ? "bg-[#FFF9E6] text-[#F59E0B]"
                                                        : "bg-[#E6F7ED] text-[#10B981]"
                                                }`}
                                            >
                                                {isPending ? "Pending" : "Answered"}
                                            </span>
                                        </div>

                                        {/* Body Content */}
                                        <p className="text-slate-600 text-xs sm:text-sm font-medium mt-3.5 mb-4 leading-relaxed line-clamp-2">
                                            {q.description}
                                        </p>

                                        {/* Footer */}
                                        <div className="flex justify-between items-center pt-3 border-t border-slate-100/60 text-slate-400 text-xs font-semibold">
                                            <span>{q.subcategory?.title || "General"}</span>
                                            <span>{formatTime(q.createdAt)}</span>
                                        </div>
                                    </div>
                                );
                            })}

                            {/* Pagination Controls */}
                            {meta && meta.total > 0 && (
                                <div className="bg-white p-4 rounded-2xl border border-slate-100 flex justify-end">
                                    <Pagination
                                        current={page}
                                        pageSize={limit}
                                        total={meta.total}
                                        onChange={(newPage, newPageSize) => {
                                            setPage(newPage);
                                            setLimit(newPageSize);
                                        }}
                                        showSizeChanger
                                        pageSizeOptions={["5", "10", "20", "50"]}
                                    />
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* Right Section - Detail & Reply */}
                {selectedQuestion && (
                    <div className="lg:col-span-1">
                        <div className="bg-[#ffffff] rounded-2xl p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.01)] space-y-6">
                            {/* Header profile row */}
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-full bg-[#FFF3EB] text-[#E8771A] flex items-center justify-center font-bold text-base shrink-0">
                                    {getInitials(selectedQuestion.user?.name)}
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                        <span className="font-bold text-slate-800 text-base">
                                            {selectedQuestion.user?.name || "User"}
                                        </span>
                                        <span
                                            className={`text-[9px] font-bold px-2.5 py-0.5 rounded-full ${
                                                selectedQuestion.status === "PENDING"
                                                    ? "bg-[#FFF9E6] text-[#F59E0B]"
                                                    : "bg-[#E6F7ED] text-[#10B981]"
                                            }`}
                                        >
                                            {selectedQuestion.status === "PENDING"
                                                ? "Pending"
                                                : "Answered"}
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-400 m-0">
                                        {selectedQuestion.user?.email || "N/A"}
                                    </p>
                                </div>
                            </div>

                            {/* Related subcategory info */}
                            {selectedQuestion.subcategory?.title && (
                                <div className="bg-[#E6F4EA] px-4 py-2.5 rounded-xl text-xs text-slate-600 flex items-center flex-wrap gap-1 border border-emerald-100/60">
                                    <span>Subcategory:</span>
                                    <span className="text-primary font-bold">
                                        {selectedQuestion.subcategory.title}
                                    </span>
                                </div>
                            )}

                            {/* Attached Image if available */}
                            {selectedQuestion.image && (
                                <div className="space-y-2">
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 m-0 flex items-center gap-1.5">
                                        <PictureOutlined />
                                        <span>Attachment</span>
                                    </h3>
                                    <div className="rounded-2xl overflow-hidden border border-slate-200 max-w-sm">
                                        <Image
                                            src={getImageUrl(selectedQuestion.image) || ""}
                                            alt="Question attachment"
                                            className="object-cover max-h-60 rounded-2xl"
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Question Text details */}
                            <div className="space-y-2">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 m-0">
                                    Question
                                </h3>
                                <p className="text-sm text-slate-600 font-medium leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                    {selectedQuestion.description}
                                </p>
                            </div>

                            {/* Previous Admin Reply if answered */}
                            {selectedQuestion.adminReply && (
                                <div className="space-y-2">
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 m-0">
                                        Current Reply
                                    </h3>
                                    <div className="text-sm text-slate-700 font-medium leading-relaxed bg-emerald-50/60 p-4 rounded-2xl border border-emerald-100">
                                        {selectedQuestion.adminReply}
                                    </div>
                                </div>
                            )}

                            {/* Your Reply textarea */}
                            <div className="space-y-2">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 m-0">
                                    {selectedQuestion.adminReply ? "Update Reply" : "Your Reply"}
                                </h3>
                                <textarea
                                    placeholder="Type a helpful response.."
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    className="w-full h-32 p-4 border border-slate-200 rounded-2xl outline-none focus:border-[#1B772B] focus:ring-2 focus:ring-[#1B772B]/10 resize-none text-sm text-slate-700 bg-slate-50/50 transition-all placeholder:text-slate-400"
                                />
                                <button
                                    onClick={handleSendReply}
                                    disabled={isSending}
                                    className="bg-primary text-white! px-5 py-2.5 rounded-xl font-semibold text-xs flex items-center gap-2 border-none cursor-pointer hover:bg-[#13531E] transition-all mt-3 active:scale-95 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isSending ? (
                                        <Spin size="small" />
                                    ) : (
                                        <SendOutlined className="text-sm" />
                                    )}
                                    <span>{isSending ? "Sending..." : "Send Reply"}</span>
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

"use client";

import { useState, useMemo } from "react";
import { Input } from "antd";
import { SearchOutlined, SendOutlined } from "@ant-design/icons";

interface QuestionType {
    id: string;
    userName: string;
    email: string;
    avatarInitials: string;
    questionText: string;
    category: string;
    guide: string;
    time: string;
    status: "Pending" | "Answerd";
}

const dummyQuestions: QuestionType[] = [
    {
        id: "1",
        userName: "Marcus Johnson",
        email: "example@gmail.com",
        avatarInitials: "MJ",
        questionText: "Compliance officer is asking for a printed report — where can I export from the app?",
        category: "Probe Out Alarm",
        guide: ".Guide 2",
        time: "3h ago",
        status: "Pending",
    },
    {
        id: "2",
        userName: "Marcus Johnson",
        email: "example@gmail.com",
        avatarInitials: "MJ",
        questionText: "Compliance officer is asking for a printed report — where can I export from the app?",
        category: "Prove Out Alarm",
        guide: ".Guide 2",
        time: "3h ago",
        status: "Answerd",
    },
    {
        id: "3",
        userName: "Marcus Johnson",
        email: "example@gmail.com",
        avatarInitials: "MJ",
        questionText: "Compliance officer is asking for a printed report — where can I export from the app?",
        category: "Prove Out Alarm",
        guide: ".Guide 2",
        time: "3h ago",
        status: "Answerd",
    },
    {
        id: "4",
        userName: "Alex Smith",
        email: "alex.smith@gmail.com",
        avatarInitials: "AS",
        questionText: "How do I update the user permissions for the Category managers?",
        category: "Category Setup",
        guide: ".Admin Access",
        time: "5h ago",
        status: "Pending",
    },
    {
        id: "5",
        userName: "Sarah Connor",
        email: "sarah.c@gmail.com",
        avatarInitials: "SC",
        questionText: "Is there a limit on the number of questions we can add to the checklist?",
        category: "General Questions",
        guide: ".Limits Guide",
        time: "1d ago",
        status: "Answerd",
    },
];

export default function Questions() {
    const [searchQuery, setSearchQuery] = useState("");
    const [activeTab, setActiveTab] = useState<"All" | "Pending" | "Answerd">("All");
    const [selectedQuestion, setSelectedQuestion] = useState<QuestionType | null>(null);
    const [replyText, setReplyText] = useState("");

    const handleSelectQuestion = (q: QuestionType) => {
        setSelectedQuestion(q);
        setReplyText("");
    };

    const filteredQuestions = useMemo(() => {
        return dummyQuestions.filter((q) => {
            const query = searchQuery.toLowerCase();
            const matchesSearch =
                q.userName.toLowerCase().includes(query) ||
                q.email.toLowerCase().includes(query) ||
                q.category.toLowerCase().includes(query) ||
                q.questionText.toLowerCase().includes(query);

            const matchesTab =
                activeTab === "All" ||
                (activeTab === "Pending" && q.status === "Pending") ||
                (activeTab === "Answerd" && q.status === "Answerd");

            return matchesSearch && matchesTab;
        });
    }, [searchQuery, activeTab]);

    return (
        <div className="p-6 space-y-6">
            {/* Search & Filter Header Row */}
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.01)] flex flex-wrap gap-4 items-center">
                {/* Search */}
                <Input
                    placeholder="Search by name, email or area..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    prefix={<SearchOutlined className="text-slate-400 mr-2 text-lg" />}
                    className="w-full sm:w-80 h-10 rounded-xl bg-slate-50 border-slate-200 focus:border-[#1B772B] focus:bg-white transition-all text-sm"
                    bordered={false}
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
                            className={`px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all border-none ${activeTab === tab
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
                className={`grid grid-cols-1 ${selectedQuestion ? "lg:grid-cols-2" : "lg:grid-cols-1"
                    } gap-6`}
            >
                {/* Left Section - Question List */}
                <div
                    className={`${selectedQuestion ? "lg:col-span-1" : "w-full"
                        } space-y-4`}
                >
                    {filteredQuestions.length === 0 ? (
                        <div className="bg-white rounded-2xl p-10 border border-slate-100 text-center text-slate-400">
                            No questions found.
                        </div>
                    ) : (
                        filteredQuestions.map((q) => (
                            <div
                                key={q.id}
                                onClick={() => handleSelectQuestion(q)}
                                className={`bg-white rounded-2xl p-5 border cursor-pointer transition-all flex flex-col justify-between hover:shadow-[0_4px_20px_rgba(0,0,0,0.02)] ${selectedQuestion?.id === q.id
                                    ? "border-[#1B772B] shadow-[0_4px_16px_rgba(27,119,43,0.04)]"
                                    : "border-slate-100"
                                    }`}
                            >
                                {/* Header */}
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-[#FFF3EB] text-[#E8771A] flex items-center justify-center font-bold text-sm shrink-0">
                                            {q.avatarInitials}
                                        </div>
                                        <span className="font-bold text-slate-800 text-sm sm:text-base">
                                            {q.userName}
                                        </span>
                                    </div>
                                    <span
                                        className={`text-[10px] font-bold px-3 py-1 rounded-full ${q.status === "Pending"
                                            ? "bg-[#FFF9E6] text-[#F59E0B]"
                                            : "bg-[#E6F7ED] text-[#10B981]"
                                            }`}
                                    >
                                        {q.status === "Pending" ? "Pending" : "Answerd"}
                                    </span>
                                </div>

                                {/* Body Content */}
                                <p className="text-slate-600 text-xs sm:text-sm font-medium mt-3.5 mb-4 leading-relaxed line-clamp-2">
                                    {q.questionText}
                                </p>

                                {/* Footer */}
                                <div className="flex justify-between items-center pt-3 border-t border-slate-100/60 text-slate-400 text-xs font-semibold">
                                    <span>{q.category}</span>
                                    <span>{q.time}</span>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Right Section - Detail & Reply */}
                {selectedQuestion && (
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.01)] space-y-6">
                            {/* Header profile row */}
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-full bg-[#FFF3EB] text-[#E8771A] flex items-center justify-center font-bold text-base shrink-0">
                                    {selectedQuestion.avatarInitials}
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                        <span className="font-bold text-slate-800 text-base">
                                            {selectedQuestion.userName}
                                        </span>
                                        <span
                                            className={`text-[9px] font-bold px-2.5 py-0.5 rounded-full ${selectedQuestion.status === "Pending"
                                                ? "bg-[#FFF9E6] text-[#F59E0B]"
                                                : "bg-[#E6F7ED] text-[#10B981]"
                                                }`}
                                        >
                                            {selectedQuestion.status === "Pending" ? "Pending" : "Answerd"}
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-400 m-0">{selectedQuestion.email}</p>
                                </div>
                            </div>

                            {/* Related tree info capsules */}
                            <div className="bg-[#E6F4EA] px-4 py-2.5 rounded-xl text-xs text-slate-600 flex items-center flex-wrap gap-1 border border-emerald-100/60">
                                <span>Related Tree:</span>
                                <span className="text-[#1B772B] font-bold">{selectedQuestion.category}</span>
                                <span className="text-slate-400">{selectedQuestion.guide}</span>
                            </div>

                            {/* Question Text details */}
                            <div className="space-y-2">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 m-0">
                                    Question
                                </h3>
                                <p className="text-sm text-slate-600 font-medium leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                    {selectedQuestion.questionText}
                                </p>
                            </div>

                            {/* Your Reply textarea */}
                            <div className="space-y-2">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 m-0">
                                    Your Reply
                                </h3>
                                <textarea
                                    placeholder="Type a helpful response.."
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    className="w-full h-32 p-4 border border-slate-200 rounded-2xl outline-none focus:border-[#1B772B] focus:ring-2 focus:ring-[#1B772B]/10 resize-none text-sm text-slate-700 bg-slate-50/50 transition-all placeholder:text-slate-400"
                                />
                                <button className="bg-[#1B772B] text-white! px-5 py-2.5 rounded-xl font-semibold text-xs flex items-center gap-2 border-none cursor-pointer hover:bg-[#13531E] transition-all mt-3 active:scale-95 shadow-sm">
                                    <SendOutlined className="text-sm" />
                                    <span>Send Reply</span>
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

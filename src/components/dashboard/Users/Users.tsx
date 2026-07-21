"use client";

import React, { useState, useMemo } from "react";
import { Table, Modal, Input } from "antd";
import {
    EyeOutlined,
    MailOutlined,
    PhoneOutlined,
    SearchOutlined,
} from "@ant-design/icons";

interface UserDataType {
    key: string;
    userName: string;
    email: string;
    phoneNumber: string;
    joined: string;
    status: string;
}

const dummyUserData: UserDataType[] = [
    {
        key: "1",
        userName: "Alex",
        email: "example@gmail.com",
        phoneNumber: "01700000000",
        joined: "26 July,2026",
        status: "Active",
    },
    {
        key: "2",
        userName: "John Delgado",
        email: "john.delgado@gmail.com",
        phoneNumber: "4376587678",
        joined: "25 July,2026",
        status: "Active",
    },
    {
        key: "3",
        userName: "Sarah Connor",
        email: "sarah.connor@gmail.com",
        phoneNumber: "9876543210",
        joined: "24 July,2026",
        status: "Active",
    },
    {
        key: "4",
        userName: "Bruce Wayne",
        email: "bruce@wayne.com",
        phoneNumber: "1112223333",
        joined: "23 July,2026",
        status: "Active",
    },
    {
        key: "5",
        userName: "Clark Kent",
        email: "clark@dailyplanet.com",
        phoneNumber: "5556667777",
        joined: "22 July,2026",
        status: "Active",
    },
    {
        key: "6",
        userName: "Diana Prince",
        email: "diana@themyscira.org",
        phoneNumber: "8889990000",
        joined: "21 July,2026",
        status: "Active",
    },
];

export default function Users() {
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedUser, setSelectedUser] = useState<UserDataType | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleOpenModal = (user: UserDataType) => {
        setSelectedUser(user);
        setIsModalOpen(true);
    };

    const filteredData = useMemo(() => {
        if (!searchQuery) return dummyUserData;
        const query = searchQuery.toLowerCase();
        return dummyUserData.filter(
            (user) =>
                user.userName.toLowerCase().includes(query) ||
                user.email.toLowerCase().includes(query) ||
                user.phoneNumber.includes(query)
        );
    }, [searchQuery]);

    const columns = [
        {
            title: "User Name",
            dataIndex: "userName",
            key: "userName",
            align: "center" as const,
        },
        {
            title: "Email",
            dataIndex: "email",
            key: "email",
            align: "center" as const,
        },
        {
            title: "Phone Number",
            dataIndex: "phoneNumber",
            key: "phoneNumber",
            align: "center" as const,
        },
        {
            title: "Joined",
            dataIndex: "joined",
            key: "joined",
            align: "center" as const,
        },
        {
            title: "Status",
            dataIndex: "status",
            key: "status",
            align: "center" as const,
            render: (status: string) => (
                <span className="bg-[#E6F7ED] text-[#10B981] font-semibold text-xs px-3.5 py-1 rounded-full inline-block">
                    {status}
                </span>
            ),
        },
        {
            title: "Action",
            key: "action",
            align: "center" as const,
            render: (_: any, record: UserDataType) => (
                <EyeOutlined
                    onClick={() => handleOpenModal(record)}
                    className="text-slate-500 hover:text-slate-700 cursor-pointer text-base"
                />
            ),
        },
    ];

    return (
        <div>
            {/* Search Input Container */}
            <div className="bg-white p-4 rounded-t-2xl border-t border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.01)] flex items-center">
                <Input
                    placeholder="Search by name, email, phone..."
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
            </div>

            <div className="space-y-4">
                {/* Table section */}
                <div className="bg-white rounded-b-2xl p-5 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.01)] users-list-table">
                    <Table
                        dataSource={filteredData}
                        columns={columns}
                        pagination={false}
                        rowKey="key"
                        locale={{ emptyText: "No users found" }}
                    />
                </div>
            </div>

            {/* Modal section matching the custom design exactly */}
            <Modal
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={null}
                width={580}
                centered
                className="user-profile-modal"
            >
                {selectedUser && (
                    <div className="py-2">
                        {/* Header info */}
                        <div className="mb-6">
                            <h2 className="text-xl font-bold text-slate-800 m-0">User Profile</h2>
                            <p className="text-xs text-slate-400 font-medium m-0 mt-0.5">
                                View user information and account details.
                            </p>
                        </div>

                        {/* Profile Row */}
                        <div className="flex justify-between items-center mb-6">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-full bg-[#1B772B] flex items-center justify-center text-white text-xl font-bold shrink-0">
                                    {selectedUser.userName.slice(0, 2).toUpperCase()}
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-slate-800 m-0">
                                        {selectedUser.userName}
                                    </h3>
                                    <p className="text-sm text-slate-400 m-0">{selectedUser.email}</p>
                                </div>
                            </div>
                            <button className="bg-red-50 text-[#DC2626] font-semibold text-xs px-4 py-2 rounded-lg border border-red-100 hover:bg-red-100 transition-colors cursor-pointer">
                                Block User
                            </button>
                        </div>

                        {/* Details Box */}
                        <div className="border border-slate-100 rounded-2xl p-5 bg-white space-y-4">
                            <div className="flex items-start gap-3">
                                <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center shrink-0">
                                    <MailOutlined className="text-[#1B772B] text-base" />
                                </div>
                                <div>
                                    <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">
                                        Email Address
                                    </span>
                                    <span className="text-sm font-bold text-slate-800 mt-0.5 block">
                                        {selectedUser.email}
                                    </span>
                                </div>
                            </div>

                            <hr className="border-slate-100/60 my-2" />

                            <div className="flex items-start gap-3">
                                <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center shrink-0">
                                    <PhoneOutlined className="text-[#1B772B] text-base" />
                                </div>
                                <div>
                                    <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">
                                        Phone Number
                                    </span>
                                    <span className="text-sm font-bold text-slate-800 mt-0.5 block">
                                        {selectedUser.phoneNumber}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </Modal>

            <style>{`
        .users-list-table .ant-table {
          background: transparent !important;
        }
        .users-list-table .ant-table-thead > tr > th {
          background: transparent !important;
          color: #E8771A !important;
          font-weight: 700 !important;
          font-size: 15px !important;
          border-bottom: 1px solid #f1f5f9 !important;
          padding: 14px 8px !important;
        }
        .users-list-table .ant-table-tbody > tr > td {
          border-bottom: 1px solid #f1f5f9 !important;
          padding: 16px 8px !important;
          font-size: 14px !important;
          color: #475569 !important;
          background: transparent !important;
        }
        .users-list-table .ant-table-tbody > tr:last-child > td {
          border-bottom: none !important;
        }
        .users-list-table .ant-table-tbody > tr:hover > td {
          background: #fafbfc !important;
        }
        .user-profile-modal .ant-modal-content {
          border-radius: 16px !important;
          padding: 24px !important;
        }
      `}</style>
        </div>
    );
}

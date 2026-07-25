"use client";

import React, { useState, useEffect } from "react";
import { Table, Modal, Input, Spin, message } from "antd";
import {
    EyeOutlined,
    MailOutlined,
    ClockCircleOutlined,
    CalendarOutlined,
    UserOutlined,
    SearchOutlined,
} from "@ant-design/icons";
import {
    useGetAllUsersQuery,
    useGetSingleUserQuery,
    useUpdateUserStatusMutation,
} from "@/redux/features/admin/adminApi";
import { useDebounce } from "@/hooks/useDebounce";

interface IUserItem {
    id: string;
    name: string;
    email: string;
    lastLogin?: string;
    createdAt: string;
    status: string;
    isActive: boolean;
    isEmailVerified: boolean;
    role: string;
}

interface TableUserDataType {
    key: string;
    id: string;
    userName: string;
    email: string;
    lastLogin: string;
    joined: string;
    status: string;
    rawUser: IUserItem;
}

const getUserStatusLabel = (status?: string, isActive?: boolean): "ACTIVE" | "BLOCKED" => {
    if (status) {
        const upper = status.toUpperCase();
        if (upper === "BLOCKED") return "BLOCKED";
        if (upper === "ACTIVE") return "ACTIVE";
    }
    return isActive === false ? "BLOCKED" : "ACTIVE";
};

export default function Users() {
    const [searchInput, setSearchInput] = useState("");
    const debouncedSearchTerm = useDebounce(searchInput, 500);
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Reset page to 1 on debounced search change
    useEffect(() => {
        setPage(1);
    }, [debouncedSearchTerm]);

    // Fetch users list with debounced search term
    const { data: usersResponse, isLoading, isFetching } = useGetAllUsersQuery({
        searchTerm: debouncedSearchTerm || undefined,
        page,
        limit,
    });

    // Fetch single user details when modal opens
    const { data: singleUserResponse, isLoading: isSingleUserLoading } =
        useGetSingleUserQuery(selectedUserId, {
            skip: !selectedUserId || !isModalOpen,
        });

    // Mutation to update user status
    const [updateUserStatus, { isLoading: isUpdatingStatus }] =
        useUpdateUserStatusMutation();

    const usersData: IUserItem[] = usersResponse?.data || [];
    const meta = usersResponse?.meta;
    const singleUser = singleUserResponse?.data;

    const handleOpenModal = (id: string) => {
        setSelectedUserId(id);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedUserId(null);
    };

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchInput(e.target.value);
    };

    const handleToggleStatus = async (id: string) => {
        try {
            await updateUserStatus(id).unwrap();
            message.success("User status updated successfully");
        } catch (error: any) {
            message.error(error?.data?.message || "Failed to update user status");
        }
    };

    const tableData: TableUserDataType[] = usersData.map((user: IUserItem) => ({
        key: user.id,
        id: user.id,
        userName: user.name || "N/A",
        email: user.email,
        lastLogin: user.lastLogin
            ? new Date(user.lastLogin).toLocaleString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
              })
            : "N/A",
        joined: user.createdAt
            ? new Date(user.createdAt).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
              })
            : "N/A",
        status: getUserStatusLabel(user.status, user.isActive),
        rawUser: user,
    }));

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
            title: "Last Login",
            dataIndex: "lastLogin",
            key: "lastLogin",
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
            render: (status: string, record: TableUserDataType) => {
                const userStatus = getUserStatusLabel(status, record.rawUser.isActive);
                const isBlocked = userStatus === "BLOCKED";
                return (
                    <span
                        className={`font-semibold text-xs px-3.5 py-1 rounded-full inline-block ${
                            isBlocked
                                ? "bg-red-100 text-red-600"
                                : "bg-[#E6F7ED] text-[#10B981]"
                        }`}
                    >
                        {userStatus}
                    </span>
                );
            },
        },
        {
            title: "Action",
            key: "action",
            align: "center" as const,
            render: (_: any, record: TableUserDataType) => {
                const userStatus = getUserStatusLabel(record.status, record.rawUser.isActive);
                const isBlocked = userStatus === "BLOCKED";
                return (
                    <div className="flex items-center justify-center gap-3">
                        <EyeOutlined
                            onClick={() => handleOpenModal(record.id)}
                            className="text-[#10B981] hover:text-[#059669] cursor-pointer text-base"
                            title="View Details"
                        />
                        <button
                            onClick={() => handleToggleStatus(record.id)}
                            disabled={isUpdatingStatus}
                            className={`font-semibold text-xs px-3 py-1 rounded-lg border transition-colors cursor-pointer ${
                                isBlocked
                                    ? "bg-emerald-50 text-[#10B981] border-emerald-200 hover:bg-emerald-100"
                                    : "bg-red-50 text-[#DC2626] border-red-100 hover:bg-red-100"
                            }`}
                        >
                            {isBlocked ? "Unblock" : "Block"}
                        </button>
                    </div>
                );
            },
        },
    ];

    const singleUserStatus = singleUser
        ? getUserStatusLabel(singleUser?.status, singleUser?.isActive)
        : "ACTIVE";
    const isSingleUserBlocked = singleUserStatus === "BLOCKED";

    return (
        <div>
            {/* Search Input Container */}
            <div className="bg-white p-4 rounded-t-2xl border-t border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.01)] flex items-center">
                <Input
                    placeholder="Search by name, email..."
                    value={searchInput}
                    onChange={handleSearchChange}
                    prefix={<SearchOutlined className="text-slate-400 mr-2 text-lg" />}
                    className="w-full sm:w-80 h-10 rounded-xl bg-slate-50 border-slate-200 focus:border-primary focus:bg-white transition-all text-sm"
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
                        dataSource={tableData}
                        columns={columns}
                        loading={isLoading || isFetching}
                        pagination={{
                            current: page,
                            pageSize: limit,
                            total: meta?.total || 0,
                            onChange: (newPage, newPageSize) => {
                                setPage(newPage);
                                if (newPageSize && newPageSize !== limit) {
                                    setLimit(newPageSize);
                                }
                            },
                            showSizeChanger: true,
                            pageSizeOptions: ["5", "10", "20", "50"],
                        }}
                        rowKey="key"
                        locale={{ emptyText: "No users found" }}
                    />
                </div>
            </div>

            {/* Modal section for Single User details */}
            <Modal
                open={isModalOpen}
                onCancel={handleCloseModal}
                footer={null}
                width={580}
                centered
                className="user-profile-modal"
            >
                {isSingleUserLoading ? (
                    <div className="py-12 text-center">
                        <Spin size="large" />
                    </div>
                ) : singleUser ? (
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
                                <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-white text-xl font-bold shrink-0">
                                    {(singleUser?.name || singleUser?.email).slice(0, 2).toUpperCase()}
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-slate-800 m-0">
                                        {singleUser?.name || "N/A"}
                                    </h3>
                                    <p className="text-sm text-slate-400 m-0">{singleUser?.email}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <span
                                    className={`font-semibold text-xs px-3.5 py-1.5 rounded-full inline-block ${
                                        isSingleUserBlocked
                                            ? "bg-red-100 text-red-600"
                                            : "bg-[#E6F7ED] text-[#10B981]"
                                    }`}
                                >
                                    {singleUserStatus}
                                </span>
                                <button
                                    onClick={() => handleToggleStatus(singleUser?.id)}
                                    disabled={isUpdatingStatus}
                                    className={`font-semibold text-xs px-4 py-2 rounded-lg border transition-colors cursor-pointer ${
                                        isSingleUserBlocked
                                            ? "bg-emerald-50 text-[#10B981] border-emerald-200 hover:bg-emerald-100"
                                            : "bg-red-50 text-[#DC2626] border-red-100 hover:bg-red-100"
                                    }`}
                                >
                                    {isSingleUserBlocked ? "Unblock User" : "Block User"}
                                </button>
                            </div>
                        </div>

                        {/* Details Box */}
                        <div className="border border-slate-100 rounded-2xl p-5 bg-white space-y-4">
                            <div className="flex items-start gap-3">
                                <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center shrink-0">
                                    <MailOutlined className="text-primary text-base" />
                                </div>
                                <div>
                                    <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">
                                        Email Address
                                    </span>
                                    <span className="text-sm font-bold text-slate-800 mt-0.5 block">
                                        {singleUser?.email}
                                    </span>
                                </div>
                            </div>

                            <hr className="border-slate-100/60 my-2" />

                            <div className="flex items-start gap-3">
                                <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center shrink-0">
                                    <UserOutlined className="text-primary text-base" />
                                </div>
                                <div>
                                    <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">
                                        Role
                                    </span>
                                    <span className="text-sm font-bold text-slate-800 mt-0.5 block">
                                        {singleUser?.role}
                                    </span>
                                </div>
                            </div>

                            <hr className="border-slate-100/60 my-2" />

                            <div className="flex items-start gap-3">
                                <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center shrink-0">
                                    <ClockCircleOutlined className="text-primary text-base" />
                                </div>
                                <div>
                                    <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">
                                        Last Login
                                    </span>
                                    <span className="text-sm font-bold text-slate-800 mt-0.5 block">
                                        {singleUser?.lastLogin
                                            ? new Date(singleUser?.lastLogin).toLocaleString("en-GB", {
                                                  day: "numeric",
                                                  month: "short",
                                                  year: "numeric",
                                                  hour: "2-digit",
                                                  minute: "2-digit",
                                              })
                                            : "N/A"}
                                    </span>
                                </div>
                            </div>

                            <hr className="border-slate-100/60 my-2" />

                            <div className="flex items-start gap-3">
                                <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center shrink-0">
                                    <CalendarOutlined className="text-primary text-base" />
                                </div>
                                <div>
                                    <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">
                                        Joined Date
                                    </span>
                                    <span className="text-sm font-bold text-slate-800 mt-0.5 block">
                                        {singleUser?.createdAt
                                            ? new Date(singleUser?.createdAt).toLocaleDateString("en-GB", {
                                                  day: "numeric",
                                                  month: "short",
                                                  year: "numeric",
                                              })
                                            : "N/A"}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : null}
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

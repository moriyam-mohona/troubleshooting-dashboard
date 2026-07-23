"use client";

import { Table } from "antd";
import { EyeOutlined } from "@ant-design/icons";
import { useRouter } from "next/navigation";
import { useGetAllUsersQuery } from "@/redux/features/admin/adminApi";

interface IUserItem {
    id: string;
    name: string;
    email: string;
    lastLogin?: string;
    createdAt: string;
    status: string;
    isActive: boolean;
}

interface TableUserDataType {
    key: string;
    userName: string;
    email: string;
    lastLogin: string;
    joined: string;
    status: string;
    isBlocked: boolean;
}

export default function RecentJoined() {
    const router = useRouter();

    const { data: usersResponse, isLoading, isFetching } = useGetAllUsersQuery({
        page: 1,
        limit: 5,
    });

    const usersData: IUserItem[] = usersResponse?.data || [];

    const tableData: TableUserDataType[] = usersData.map((user: IUserItem) => {
        const isBlocked =
            user.status?.toUpperCase() === "BLOCKED" || user.isActive === false;
        return {
            key: user.id,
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
            status: isBlocked ? "BLOCKED" : "ACTIVE",
            isBlocked,
        };
    });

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
            render: (status: string, record: TableUserDataType) => (
                <span
                    className={`font-semibold text-xs px-3.5 py-1 rounded-full inline-block ${
                        record.isBlocked
                            ? "bg-red-100 text-red-600"
                            : "bg-[#E6F7ED] text-[#10B981]"
                    }`}
                >
                    {status}
                </span>
            ),
        },
        {
            title: "Action",
            key: "action",
            align: "center" as const,
            render: () => (
                <EyeOutlined
                    onClick={() => router.push("/admin/users")}
                    className="text-[#10B981] hover:text-[#059669] cursor-pointer text-base"
                />
            ),
        },
    ];

    return (
        <div className="space-y-4">
            {/* Header section */}
            <div className="flex justify-between items-end">
                <div>
                    <h2 className="text-xl font-bold text-slate-800 m-0">Recent Joined</h2>
                    <p className="text-xs text-slate-400 font-medium m-0 mt-0.5">
                        Keep track of the latest user registrations.
                    </p>
                </div>
                <button
                    onClick={() => router.push("/admin/users")}
                    className="border border-primary text-primary px-5 py-1.5 rounded-lg text-xs font-semibold hover:bg-primary/5 transition-all cursor-pointer bg-transparent"
                >
                    View All
                </button>
            </div>
            {/* Table section */}
            <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.01)] recent-joined-table">
                <Table
                    dataSource={tableData}
                    columns={columns}
                    loading={isLoading || isFetching}
                    pagination={false}
                    rowKey="key"
                    locale={{ emptyText: "No recent users found" }}
                />
            </div>
            <style>{`
        .recent-joined-table .ant-table {
          background: transparent !important;
        }
        .recent-joined-table .ant-table-thead > tr > th {
          background: transparent !important;
          color: #E8771A !important;
          font-weight: 700 !important;
          font-size: 15px !important;
          border-bottom: 1px solid #f1f5f9 !important;
          padding: 14px 8px !important;
        }
        .recent-joined-table .ant-table-tbody > tr > td {
          border-bottom: 1px solid #f1f5f9 !important;
          padding: 16px 8px !important;
          font-size: 14px !important;
          color: #475569 !important;
          background: transparent !important;
        }
        .recent-joined-table .ant-table-tbody > tr:last-child > td {
          border-bottom: none !important;
        }
        .recent-joined-table .ant-table-tbody > tr:hover > td {
          background: #fafbfc !important;
        }
      `}</style>
        </div>
    );
}
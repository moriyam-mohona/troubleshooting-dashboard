"use client";

import { Table } from "antd";
import { EyeOutlined } from "@ant-design/icons";
import { useRouter } from "next/navigation";
interface UserDataType {
    key: string;
    userName: string;
    email: string;
    phoneNumber: string;
    joined: string;
    status: string;
}
const dummyUserData: UserDataType[] = Array(6)
    .fill({
        userName: "Alex",
        email: "example@gmail.com",
        phoneNumber: "4376587678",
        joined: "26 July,2026",
        status: "Active",
    })
    .map((item, index) => ({
        ...item,
        key: index.toString(),
    }));
export default function RecentJoined() {
    const router = useRouter();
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
            render: () => (
                <EyeOutlined className="text-slate-500 hover:text-slate-700 cursor-pointer text-base" />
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
                    className="border border-[#1B772B] text-[#1B772B] px-5 py-1.5 rounded-lg text-xs font-semibold hover:bg-[#1B772B]/5 transition-all cursor-pointer bg-transparent"
                >
                    View All
                </button>
            </div>
            {/* Table section */}
            <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.01)] recent-joined-table">
                <Table
                    dataSource={dummyUserData}
                    columns={columns}
                    pagination={false}
                    rowKey="key"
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
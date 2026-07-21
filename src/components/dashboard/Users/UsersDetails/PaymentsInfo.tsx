import { useState, useEffect } from "react";
import { Button, Card, Table } from "antd";
import { MoreOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useGetPaymentListOfUserQuery } from "@/redux/features/admin/adminApi";

interface PaymentItem {
  key: string;
  date: string;
  time: string;
  amount: string;
  method: string;
}

interface PaymentsInfoProps {
  id?: string;
  clientBookings?: any[];
}

export default function PaymentsInfo({ id, clientBookings = [] }: PaymentsInfoProps) {
  const [payments, setPayments] = useState<PaymentItem[]>([]);

  const { data: paymentData } = useGetPaymentListOfUserQuery(id)
  console.log("paymentData", paymentData);


  // Sync payments dynamically
  useEffect(() => {
    if (clientBookings && Array.isArray(clientBookings)) {
      const mappedPayments = clientBookings
        .filter((b: any) => b.payment)
        .map((b: any) => {
          const dateVal = b.payment.paidAt || b.payment.createdAt
            ? dayjs(b.payment.paidAt || b.payment.createdAt).format("MMM DD, YYYY").toLowerCase()
            : "-";
          const timeVal = b.payment.paidAt || b.payment.createdAt
            ? dayjs(b.payment.paidAt || b.payment.createdAt).format("h:mm A")
            : "3:00 Pm";

          return {
            key: b.payment.id || b.payment._id || b.id,
            date: dateVal,
            time: timeVal,
            amount: `$${b.payment.amount || b.totalAmount || 0}`,
            method: b.payment.stripeSessionId ? "Stripe" : "Card",
          } as PaymentItem;
        });
      setPayments(mappedPayments);
    }
  }, [clientBookings]);
  // Calculate dynamic total paid
  const totalPaidAmount = payments.reduce((sum, p) => {
    const val = parseFloat(p.amount.replace("$", ""));
    return sum + (isNaN(val) ? 0 : val);
  }, 0);

  const paymentColumns = [
    {
      title: "Date",
      dataIndex: "date",
      key: "date",
      render: (text: string) => <span className="text-slate-600 font-medium text-sm">{text}</span>,
    },
    {
      title: "Time",
      dataIndex: "time",
      key: "time",
      render: (text: string) => <span className="text-slate-600 font-medium text-sm">{text}</span>,
    },
    {
      title: "Amount",
      dataIndex: "amount",
      key: "amount",
      render: (text: string) => <span className="text-slate-800 font-bold text-sm">{text}</span>,
    },
    {
      title: "Method",
      dataIndex: "method",
      key: "method",
      render: (text: string) => <span className="text-slate-600 font-medium text-sm">{text}</span>,
    },
    {
      title: "Action",
      key: "action",
      render: () => (
        <Button type="text" shape="circle" icon={<MoreOutlined className="text-slate-500 text-base" />} />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Total paid header block */}
      <Card bordered={false} className="shadow-sm border border-slate-100 rounded-2xl bg-slate-50 mb-6!" styles={{ body: { padding: "16px 24px" } }}>
        <span className="text-slate-400 block font-medium text-xs">Total Paid</span>
        <span className="text-3xl font-extrabold text-slate-800 mt-1 block">${totalPaidAmount}</span>
      </Card>

      {/* Table display */}
      <div className="rounded-2xl bg-white border border-slate-100/50 shadow-sm">
        <Table
          dataSource={payments}
          columns={paymentColumns}
          pagination={false}
          className="booking-table-styled"
        />
      </div>
    </div>
  );
}

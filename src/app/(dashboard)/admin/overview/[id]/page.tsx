"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import BookingDetail from "@/components/dashboard/Overview/BookingDetail";

export default function BookingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  // return (
  //   <div className="p-6 text-center max-w-xl mx-auto space-y-4">
  //     <p className="text-red-500 font-semibold text-lg">Booking request not found.</p>
  //     <Button onClick={() => router.push("/admin/overview")} type="primary">
  //       Back to Overview
  //     </Button>
  //   </div>
  // );


  return (
    <div className="p-6">
      <BookingDetail id={id} onBack={() => router.push("/admin/overview")} />
    </div>
  );
}

// Simple fallback Button definition if not imported
import { Button } from "antd";

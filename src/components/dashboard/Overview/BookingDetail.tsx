"use client";

import { useState, useEffect } from "react";
import { Button, Card, Col, Row, Select, Collapse, Spin, Tag } from "antd";
import { LeftOutlined } from "@ant-design/icons";
import { useGetSingleBookingQuery, useUpdateBookingStatusMutation } from "@/redux/features/admin/adminApi";
import dayjs from "dayjs";
import Swal from "sweetalert2";

const { Panel } = Collapse;

interface BookingDetailProps {
  id: string;
  onBack: () => void;
}

export default function BookingDetail({ id, onBack }: BookingDetailProps) {
  const [activeTab, setActiveTab] = useState<"user" | "service">("user");
  const [status, setStatus] = useState<string>("Pending");

  // Call the single booking query directly passing the id
  const { data: bookingDetailsData, isLoading } = useGetSingleBookingQuery(id);
  const booking = bookingDetailsData?.data;
  const [updateBookingStatus, { isLoading: isUpdating }] = useUpdateBookingStatusMutation();

  const handleConfirm = async () => {
    try {
      await updateBookingStatus({
        bookingId: id,
        data: {
          status: "CONFIRMED",
        },
      }).unwrap();

      setStatus("Confirm");

      Swal.fire({
        title: "Confirmed!",
        text: "The booking has been confirmed successfully.",
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (err: any) {
      Swal.fire({
        title: "Error",
        text: (err as any)?.data?.message || "Failed to confirm the booking.",
        icon: "error",
      });
    }
  };

  useEffect(() => {
    if (booking?.status) {
      const statusVal = booking.status === "CONFIRMED" ? "Confirm" : "Pending";
      setStatus(statusVal);
    }
  }, [booking]);

  // Split name to initials
  const getInitials = (name?: string) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  const handleStatusChange = (val: string) => {
    setStatus(val);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Spin size="large" />
      </div>
    );
  }

  // Dynamic values extracted from backend response format
  const clientName = booking?.user?.name || "-";
  const clientEmail = booking?.user?.email || "-";
  const clientPhone = booking?.user?.phone || "-";

  const serviceDate = booking?.createdAt ? dayjs(booking.createdAt).format("DD MMM YYYY") : "-";
  const serviceDay = booking?.createdAt ? dayjs(booking.createdAt).format("dddd") : "-";
  const serviceName = booking?.service?.name || "-";
  const serviceDescription = booking?.service?.description || "-";
  const serviceType = booking?.service?.type || "-";

  const preferredDays = booking?.preferredDays ? booking.preferredDays.join(", ") : "-";
  const scheduledTime = booking?.scheduledTime || "-";
  const scheduledDate = booking?.scheduledDate ? dayjs(booking.scheduledDate).format("DD MMM YYYY") : "Pending";
  const noteForCoach = booking?.noteForCoach || "-";

  const servicePlan = booking?.plan?.frequency ? booking.plan.frequency.replace(/_/g, " ") : "-";
  const totalAmount = booking?.totalAmount || booking?.payment?.amount || "-";
  const planSessions = booking?.plan?.sessionsPerMonth ? `${booking.plan.sessionsPerMonth} sessions/month` : "-";
  const planPrice = booking?.plan?.pricePerMonth ? `$${booking.plan.pricePerMonth}/month` : "-";

  // Dynamic values from athleteProfile
  const athlete = booking?.user?.athleteProfile;
  const fatherName = athlete?.fatherName || "-";
  const motherName = athlete?.motherName || "-";
  const emergencyName = athlete?.emergencyContactName || "-";
  const emergencyPhone = athlete?.emergencyContactNumber || "-";

  const dob = athlete?.dateOfBirth ? dayjs(athlete.dateOfBirth).format("DD MMM YYYY") : "-";
  const school = athlete?.schoolName || "-";
  const gradYear = athlete?.graduationYear || "-";

  const guardianEmail = athlete?.guardianEmail || "-";
  const guardianPhone = athlete?.guardianPhone || "-";
  const primarySport = athlete?.primarySport || "-";
  const secondarySport = athlete?.secondarySport || "-";
  const allergies = athlete?.allergies || "-";
  const medicalConditions = athlete?.medicalConditions || "-";
  const currentInjuries = athlete?.currentInjuries || "-";
  const medications = athlete?.medications || "-";

  return (
    <div className="space-y-6">
      {/* Back button */}
      <div className="flex items-center justify-between">
        <Button
          type="text"
          icon={<LeftOutlined />}
          onClick={onBack}
          className="text-slate-600 hover:text-primary! font-semibold flex items-center gap-1.5 px-0 h-auto text-base"
        >
          Back to list
        </Button>
      </div>

      {/* Profile Header Box */}
      <Card bordered={false} className="shadow-sm border border-slate-100/50 rounded-2xl bg-white mb-6!">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-white! font-bold text-xl shadow-sm">
              {getInitials(clientName)}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800 leading-tight">{clientName}</h2>
              <p className="text-slate-500 text-sm mt-0.5">{clientEmail}</p>
              <p className="text-slate-500 text-sm leading-tight">{clientPhone}</p>
            </div>
          </div>

          <div className="flex flex-wrap md:flex-nowrap items-center gap-8 text-sm">
            <div className="space-y-1">
              <span className="text-slate-400 font-medium block">Service Date:</span>
              <span className="text-slate-700 font-semibold">{serviceDate}</span>
            </div>
            <div className="space-y-1">
              <span className="text-slate-400 font-medium block">Service Day:</span>
              <span className="text-slate-700 font-semibold">{serviceDay}</span>
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-slate-400 font-medium block text-sm">Status</span>
            {status === "Confirm" ? (
              <Tag className="px-3.5 py-1 text-sm font-semibold rounded-full border-emerald-250 bg-emerald-50 text-emerald-700 m-0">
                Already Confirmed
              </Tag>
            ) : (
              <Button
                loading={isUpdating}
                onClick={handleConfirm}
                className="h-10 px-6 rounded-xl font-semibold bg-emerald-600! hover:bg-emerald-700! text-white! border-none shadow-sm hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center"
              >
                Confirm
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Tabs Menu buttons */}
      <div className="flex items-center gap-3">
        <Button
          onClick={() => setActiveTab("user")}
          className={`h-11 px-6 rounded-xl font-semibold transition-all border-none ${activeTab === "user"
            ? "bg-primary! text-white!"
            : "bg-white text-slate-600 hover:text-primary!"
            } shadow-sm`}
        >
          User Information
        </Button>
        <Button
          onClick={() => setActiveTab("service")}
          className={`h-11 px-6 rounded-xl font-semibold transition-all border-none ${activeTab === "service"
            ? "bg-primary! text-white!"
            : "bg-white text-slate-600 hover:text-primary!"
            } shadow-sm`}
        >
          Service Information
        </Button>
      </div>

      {/* Detail Content Panels */}
      {activeTab === "user" ? (
        <div className="space-y-6">
          <Row gutter={[20, 20]}>
            {/* Guardian Info */}
            <Col xs={24} md={12}>
              <Collapse
                expandIconPosition="end"
                className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm collapse-custom"
              >
                <Panel
                  header={<span className="font-bold text-slate-800 text-base">Guardian Information</span>}
                  key="1"
                  className="bg-white"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 text-sm py-2">
                    <div>
                      <span className="text-slate-400 block font-medium">Father's Name</span>
                      <span className="text-slate-700 font-semibold text-base mt-1 block">{fatherName}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-medium">Phone Number</span>
                      <span className="text-slate-700 font-semibold text-base mt-1 block">{guardianPhone}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-medium">Mother's Name</span>
                      <span className="text-slate-700 font-semibold text-base mt-1 block">{motherName}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-medium">Emergency Contact Name</span>
                      <span className="text-slate-700 font-semibold text-base mt-1 block">{emergencyName}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-medium">Email</span>
                      <span className="text-slate-700 font-semibold text-base mt-1 block">{guardianEmail}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-medium">Emergency Contact Number</span>
                      <span className="text-slate-700 font-semibold text-base mt-1 block">{emergencyPhone}</span>
                    </div>
                  </div>
                </Panel>
              </Collapse>
            </Col>

            {/* Athlete Info */}
            <Col xs={24} md={12}>
              <Collapse
                expandIconPosition="end"
                className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm collapse-custom"
              >
                <Panel
                  header={<span className="font-bold text-slate-800 text-base">Athlete Information</span>}
                  key="1"
                  className="bg-white"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 text-sm py-2">
                    <div>
                      <span className="text-slate-400 block font-medium">Date of Birth</span>
                      <span className="text-slate-700 font-semibold text-base mt-1 block">{dob}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-medium">Secondary Sports</span>
                      <span className="text-slate-700 font-semibold text-base mt-1 block">{secondarySport}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-medium">School Name</span>
                      <span className="text-slate-700 font-semibold text-base mt-1 block">{school}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-medium">Graduation Year</span>
                      <span className="text-slate-700 font-semibold text-base mt-1 block">{gradYear}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-medium">Primary Sports</span>
                      <span className="text-slate-700 font-semibold text-base mt-1 block">{primarySport}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-medium">Allergies</span>
                      <span className="text-slate-700 font-semibold text-base mt-1 block">{allergies}</span>
                    </div>
                  </div>
                </Panel>
              </Collapse>
            </Col>
          </Row>

          {/* Medical Info */}
          <Collapse
            expandIconPosition="end"
            className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm collapse-custom"
          >
            <Panel
              header={<span className="font-bold text-slate-800 text-base">Medical information</span>}
              key="1"
              className="bg-white"
            >
              <div className="space-y-5 py-2 text-sm leading-relaxed">
                <div>
                  <h4 className="text-slate-800 font-bold text-base">Medical Conditions</h4>
                  <p className="text-slate-500 mt-1.5">{medicalConditions}</p>
                </div>
                <div>
                  <h4 className="text-slate-800 font-bold text-base">Current Injuries</h4>
                  <p className="text-slate-500 mt-1.5">{currentInjuries}</p>
                </div>
                <div>
                  <h4 className="text-slate-800 font-bold text-base">Medications</h4>
                  <p className="text-slate-500 mt-1.5">{medications}</p>
                </div>
              </div>
            </Panel>
          </Collapse>
        </div>
      ) : (
        /* Tab 2 Content ("Service Information") */
        <div className="space-y-6">
          <Card bordered={false} className="shadow-sm border border-slate-100 rounded-2xl bg-white">
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-100 pb-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 flex-1">
                  <div>
                    <span className="text-slate-400 block font-medium text-xs">Service Name:</span>
                    <span className="text-slate-700 font-semibold text-sm mt-1 block">{serviceName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium text-xs">Purchased on:</span>
                    <span className="text-slate-700 font-semibold text-sm mt-1 block">{serviceDate}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium text-xs">Service Plan:</span>
                    <span className="text-slate-700 font-semibold text-sm mt-1 block capitalize">{servicePlan.toLowerCase()}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium text-xs">Expires on:</span>
                    <span className="text-slate-700 font-semibold text-sm mt-1 block">
                      {booking?.createdAt ? dayjs(booking.createdAt).add(1, "month").format("DD MMM YYYY") : "-"}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-slate-700 font-bold text-sm">Total Pay:</span>
                  <span className="text-3xl font-extrabold text-primary">${totalAmount}</span>
                </div>
              </div>

              {/* Service Specifications */}
              <div className="">
                <div className="space-y-4">
                  <h4 className="text-slate-800 font-bold text-base m-0">Service Details</h4>
                  <div className="grid grid-cols-4 gap-y-3 gap-x-4 text-sm">
                    <div>
                      <span className="text-slate-400 block font-medium">Service Type</span>
                      <span className="text-slate-700 font-semibold block mt-1 capitalize">{serviceType.toLowerCase()}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-medium">Plan Frequency</span>
                      <span className="text-slate-700 font-semibold block mt-1 capitalize">{servicePlan.toLowerCase()}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-medium">Sessions/Month</span>
                      <span className="text-slate-700 font-semibold block mt-1">{planSessions}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-medium">Plan Price</span>
                      <span className="text-slate-700 font-semibold block mt-1">{planPrice}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-medium">Preferred Training Days</span>
                      <span className="text-slate-700 font-semibold block mt-1">{preferredDays}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-medium">Scheduled Time</span>
                      <span className="text-slate-700 font-semibold block mt-1">{scheduledTime}</span>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-slate-800 font-bold text-base">Service Description</h4>
                    <p className="text-slate-500 mt-2 text-sm leading-relaxed">
                      {serviceDescription}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-slate-800 font-bold text-base">Note for Coach</h4>
                    <p className="text-slate-500 mt-2 text-sm leading-relaxed">
                      {noteForCoach}
                    </p>
                  </div>
                </div>
              </div>



              <div className="space-y-4 pt-4 border-t border-slate-100">
                <h4 className="text-slate-800 font-bold text-base">Service History</h4>
                <div className="grid grid-cols-2 gap-4 max-w-sm text-sm">
                  <div>
                    <span className="text-slate-400 block font-medium">Service Date:</span>
                    <span className="text-slate-700 font-semibold mt-1 block">{serviceDate}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Service Day:</span>
                    <span className="text-slate-700 font-semibold mt-1 block">{serviceDay}</span>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

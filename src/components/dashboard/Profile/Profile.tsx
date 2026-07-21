"use client";

import { useState, useEffect, useRef } from "react";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/features/auth/authSlice";
import { Card, Row, Col, Input, Button, Upload, message } from "antd";
import {
  UploadOutlined,
  CameraOutlined,
  PhoneOutlined,
  MailOutlined,
  EnvironmentOutlined,
  TeamOutlined,
  TrophyOutlined,
  LineChartOutlined
} from "@ant-design/icons";
import { useGetCoachProfileQuery, useUpdateCoachProfileMutation, useUploadCoachImageMutation } from "@/redux/features/admin/adminApi";

const { TextArea } = Input;

export default function Profile() {
  // Bind form fields to state for a live reactive "Client Preview" on the right side
  const [fullName, setFullName] = useState("");
  const [professionalTitle, setProfessionalTitle] = useState("");
  const [shortBio, setShortBio] = useState("");
  const [yearsExperience, setYearsExperience] = useState("");
  const [athletesTrained, setAthletesTrained] = useState("");
  const [trainingSessions, setTrainingSessions] = useState("");
  const [emailAddress, setEmailAddress] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [location, setLocation] = useState("");
  const [photo, setPhoto] = useState("");
  const [coverPhoto, setCoverPhoto] = useState("");
  const [initialCoachData, setInitialCoachData] = useState<any>(null);

  const currentUser = useAppSelector(selectCurrentUser);

  const { data: coachData } = useGetCoachProfileQuery({});
  const [updateCoachProfile] = useUpdateCoachProfileMutation()
  const [uploadCoachImageOrCover] = useUploadCoachImageMutation()

  const avatarInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarClick = () => {
    avatarInputRef.current?.click();
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("image", file);
    formData.append("type", "profile");

    try {
      message.loading({ content: "Updating profile picture...", key: "avatarProgress" });
      const res = await uploadCoachImageOrCover(formData).unwrap();
      
      let uploadedUrl = null;
      if (res?.data) {
        if (typeof res.data === "string") {
          uploadedUrl = res.data;
        } else if (typeof res.data === "object") {
          uploadedUrl = res.data.url || res.data.path || res.data.photo || res.data.coverPhoto;
        }
      }
      if (!uploadedUrl) {
        uploadedUrl = res?.url || res?.path;
      }

      if (uploadedUrl) {
        await updateCoachProfile({ photo: uploadedUrl }).unwrap();
        setPhoto(uploadedUrl);
        message.success({ content: "Profile picture updated successfully!", key: "avatarProgress" });
      } else {
        throw new Error("Invalid response format");
      }
    } catch (err: any) {
      console.error(err);
      message.error({ content: err?.data?.message || "Failed to update profile picture.", key: "avatarProgress" });
    }
  };

  const handleCoverUpload = async (options: any) => {
    const { file, onSuccess, onError } = options;
    const formData = new FormData();
    formData.append("image", file);
    formData.append("type", "cover");

    try {
      message.loading({ content: "Updating cover photo...", key: "coverProgress" });
      const res = await uploadCoachImageOrCover(formData).unwrap();
      
      let uploadedUrl = null;
      if (res?.data) {
        if (typeof res.data === "string") {
          uploadedUrl = res.data;
        } else if (typeof res.data === "object") {
          uploadedUrl = res.data.url || res.data.path || res.data.photo || res.data.coverPhoto;
        }
      }
      if (!uploadedUrl) {
        uploadedUrl = res?.url || res?.path;
      }

      if (uploadedUrl) {
        await updateCoachProfile({ coverPhoto: uploadedUrl }).unwrap();
        setCoverPhoto(uploadedUrl);
        message.success({ content: "Cover photo updated successfully!", key: "coverProgress" });
        onSuccess(res);
      } else {
        throw new Error("Invalid response format");
      }
    } catch (err: any) {
      console.error(err);
      message.error({ content: err?.data?.message || "Failed to update cover photo.", key: "coverProgress" });
      onError(err);
    }
  };

  useEffect(() => {
    const coach = coachData?.data || coachData;
    if (coach) {
      setInitialCoachData(coach);
      if (coach.name) setFullName(coach.name);
      if (coach.professionalTitle || coach.title) setProfessionalTitle(coach.professionalTitle || coach.title);
      if (coach.shortBio || coach.bio) setShortBio(coach.shortBio || coach.bio);
      if (coach.yearsExperience !== undefined && coach.yearsExperience !== null) {
        setYearsExperience(String(coach.yearsExperience));
      }
      if (coach.athletesTrained !== undefined && coach.athletesTrained !== null) {
        setAthletesTrained(String(coach.athletesTrained));
      }
      if (coach.totalSessions !== undefined && coach.totalSessions !== null) {
        setTrainingSessions(String(coach.totalSessions));
      } else if (coach.trainingSessions !== undefined && coach.trainingSessions !== null) {
        setTrainingSessions(String(coach.trainingSessions));
      }

      const emailVal = coach.email || currentUser?.email;
      if (emailVal) setEmailAddress(emailVal);

      const phoneVal = coach.phone || currentUser?.phone;
      if (phoneVal) setPhoneNumber(phoneVal);

      const locationVal = coach.location || coach.address;
      if (locationVal) setLocation(locationVal);

      if (coach.photo) setPhoto(coach.photo);
      if (coach.coverPhoto) setCoverPhoto(coach.coverPhoto);
    }
  }, [coachData, currentUser]);

  const handleSave = async () => {
    const payload: any = {};

    // Only include updated fields in the payload
    const initialName = initialCoachData?.name || "";
    if (fullName !== initialName) payload.name = fullName;

    const initialTitle = initialCoachData?.title || initialCoachData?.professionalTitle || "";
    if (professionalTitle !== initialTitle) payload.title = professionalTitle;

    const initialBio = initialCoachData?.bio || initialCoachData?.shortBio || "";
    if (shortBio !== initialBio) payload.bio = shortBio;

    const initialYears = initialCoachData?.yearsExperience !== undefined && initialCoachData?.yearsExperience !== null 
      ? String(initialCoachData.yearsExperience) 
      : "";
    if (yearsExperience !== initialYears) {
      payload.yearsExperience = parseInt(yearsExperience, 10) || 0;
    }

    const initialAthletes = initialCoachData?.athletesTrained !== undefined && initialCoachData?.athletesTrained !== null 
      ? String(initialCoachData.athletesTrained) 
      : "";
    if (athletesTrained !== initialAthletes) {
      payload.athletesTrained = parseInt(athletesTrained, 10) || 0;
    }

    const initialSessions = initialCoachData?.totalSessions !== undefined && initialCoachData?.totalSessions !== null 
      ? String(initialCoachData.totalSessions) 
      : (initialCoachData?.trainingSessions !== undefined && initialCoachData?.trainingSessions !== null 
          ? String(initialCoachData.trainingSessions) 
          : "");
    if (trainingSessions !== initialSessions) {
      payload.totalSessions = parseInt(trainingSessions, 10) || 0;
    }

    const initialEmail = initialCoachData?.email || "";
    if (emailAddress !== initialEmail) payload.email = emailAddress;

    const initialPhone = initialCoachData?.phone || "";
    if (phoneNumber !== initialPhone) payload.phone = phoneNumber;

    const initialLocation = initialCoachData?.location || initialCoachData?.address || "";
    if (location !== initialLocation) payload.location = location;

    const initialPhoto = initialCoachData?.photo || "";
    if (photo !== initialPhoto) payload.photo = photo;

    const initialCoverPhoto = initialCoachData?.coverPhoto || "";
    if (coverPhoto !== initialCoverPhoto) payload.coverPhoto = coverPhoto;

    if (Object.keys(payload).length === 0) {
      message.info("No changes detected to save.");
      return;
    }

    try {
      message.loading({ content: "Saving profile...", key: "saveProfile" });
      await updateCoachProfile(payload).unwrap();
      message.success({ content: "Profile saved successfully!", key: "saveProfile" });
    } catch (err: any) {
      console.error(err);
      message.error({ content: err?.data?.message || "Failed to save profile.", key: "saveProfile" });
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 m-0">My Profile</h2>
          <p className="text-sm text-slate-500 mt-1">This information is visible to all your clients in the app.</p>
        </div>
      </div>

      <Row gutter={[24, 24]}>
        {/* Left Column - Edit Forms */}
        <Col xs={24} lg={14} className="space-y-6!">
          {/* Basic Info Card */}
          <Card bordered={false} className="shadow-sm border border-slate-100 rounded-2xl bg-white" title={<span className="font-bold text-slate-800 text-base">Basic Info</span>}>
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row gap-5 items-start">
                {/* Avatar with Camera Icon Badge */}
                <div onClick={handleAvatarClick} className="relative group cursor-pointer shrink-0">
                  <div className="w-20 h-20 rounded-full border-4 border-white overflow-hidden bg-slate-100 flex items-center justify-center shadow-md">
                    {photo ? (
                      <img
                        src={photo}
                        alt="Coach Avatar"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-white font-bold text-2xl">
                        {fullName ? fullName.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) : "UP"}
                      </span>
                    )}
                  </div>
                  <div className="absolute bottom-0 right-0 w-7 h-7 bg-white hover:bg-slate-50 border border-slate-200 rounded-full flex items-center justify-center shadow-sm transition-colors text-slate-500">
                    <CameraOutlined className="" />
                  </div>
                  <input
                    type="file"
                    ref={avatarInputRef}
                    onChange={handleAvatarChange}
                    accept="image/*"
                    style={{ display: "none" }}
                  />
                </div>

                <div className="flex-1 w-full space-y-4">
                  <div>
                    <label className=" font-semibold text-slate-500 block mb-1.5">Full Name</label>
                    <Input
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter full name"
                      className="h-11 rounded-xl text-slate-750 bg-white border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className=" font-semibold text-slate-500 block mb-1.5">Professional Title</label>
                    <Input
                      value={professionalTitle}
                      onChange={(e) => setProfessionalTitle(e.target.value)}
                      placeholder="Enter title"
                      className="h-11 rounded-xl text-slate-750 bg-white border border-slate-200"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className=" font-semibold text-slate-500 block mb-1.5">Cover photo</label>
                <Upload.Dragger
                  accept="image/*"
                  maxCount={1}
                  customRequest={handleCoverUpload}
                  showUploadList={false}
                  className="bg-slate-50 rounded-xl"
                >
                  <div className="py-5 text-center space-y-2">
                    <UploadOutlined className="text-2xl text-slate-400" />
                    <p className="text-sm text-slate-500 font-semibold">Drag & drop or click to upload</p>
                  </div>
                </Upload.Dragger>
              </div>

              <div>
                <label className=" font-semibold text-slate-500 block mb-1.5">Short Bio</label>
                <TextArea
                  value={shortBio}
                  onChange={(e) => setShortBio(e.target.value)}
                  placeholder="Tell your clients about your coaching philosophy..."
                  rows={8}
                  className="rounded-xl! text-slate-750 bg-white border border-slate-200 text-sm!"
                />
              </div>
            </div>
          </Card>

          {/* Achievement Stats Card */}
          <Card
            bordered={false}
            className="shadow-sm border border-slate-100 rounded-2xl bg-white"
            title={
              <div>
                <span className="font-bold text-slate-800 text-base block mt-3!">Achievement Stats</span>
                <span className=" text-slate-400 font-normal mt-0.5 block text-sm mb-3!">These show on your client-facing profile.</span>
              </div>
            }
          >
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={8} className="text-center space-y-2">
                <span className="text-xl font-extrabold text-primary block">{yearsExperience || "0"}+</span>
                <Input
                  value={yearsExperience}
                  onChange={(e) => setYearsExperience(e.target.value)}
                  className="h-10 text-center rounded-xl border border-slate-200"
                />
                <span className=" font-medium text-slate-400 block">Years Experience</span>
              </Col>
              <Col xs={24} sm={8} className="text-center space-y-2">
                <span className="text-xl font-extrabold text-primary block">{athletesTrained || "0"}+</span>
                <Input
                  value={athletesTrained}
                  onChange={(e) => setAthletesTrained(e.target.value)}
                  className="h-10 text-center rounded-xl border border-slate-200"
                />
                <span className=" font-medium text-slate-400 block">Athletes Trained</span>
              </Col>
              <Col xs={24} sm={8} className="text-center space-y-2">
                <span className="text-xl font-extrabold text-primary block">{trainingSessions || "0"}+</span>
                <Input
                  value={trainingSessions}
                  onChange={(e) => setTrainingSessions(e.target.value)}
                  className="h-10 text-center rounded-xl border border-slate-200"
                />
                <span className=" font-medium text-slate-400 block">Training Sessions</span>
              </Col>
            </Row>
          </Card>

          {/* Contact Info Card */}
          <Card bordered={false} className="shadow-sm border border-slate-100 rounded-2xl bg-white" title={<span className="font-bold text-slate-800 text-base">Contact Info</span>}>
            <div className="space-y-4">
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12}>
                  <label className=" font-semibold text-slate-500 block mb-1.5">Email Address</label>
                  <Input
                    value={emailAddress}
                    onChange={(e) => setEmailAddress(e.target.value)}
                    className="h-11 rounded-xl text-slate-750 bg-white border border-slate-200"
                  />
                </Col>
                <Col xs={24} sm={12}>
                  <label className=" font-semibold text-slate-500 block mb-1.5">Phone Number</label>
                  <Input
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="h-11 rounded-xl text-slate-750 bg-white border border-slate-200"
                  />
                </Col>
              </Row>
              <div>
                <label className=" font-semibold text-slate-500 block mb-1.5">Location</label>
                <Input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="h-11 rounded-xl text-slate-750 bg-white border border-slate-200"
                />
              </div>
            </div>
          </Card>

          {/* Save Profile Button */}
          <Button
            type="primary"
            onClick={handleSave}
            className="w-full h-12 rounded-xl font-bold text-base bg-primary! text-white! hover:bg-primary-dark! border-none shadow-none"
          >
            Save Profile
          </Button>
        </Col>

        {/* Right Column - Client Preview */}
        <Col xs={24} lg={10}>
          <Card bordered={false} className="shadow-sm border border-slate-100 rounded-2xl bg-white sticky overflow-hidden" title={<div className="text-center font-bold text-slate-800 text-base">Client Preview</div>}>
            <div className="space-y-5">
              {/* Cover Banner Area */}
              <div className="relative mb-8">
                <div className="rounded-xl overflow-hidden aspect-[16/6] bg-slate-150">
                  <img
                    src={coverPhoto}
                    alt="Profile Banner"
                    className="w-full h-full object-cover"
                  />
                </div>
                {/* Overlapping Avatar */}
                <div className="absolute -bottom-8 left-5 z-10">
                  <div className="w-20 h-20 rounded-full border-4 border-white overflow-hidden bg-slate-100 shadow-md">
                    <img
                      src={photo}
                      alt="Coach Avatar"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>

              {/* Title & Name */}
              <div className="pt-2">
                <h3 className="text-xl font-bold text-slate-800 m-0">{fullName.split(" ")[0]}</h3>
                <p className="text-sm font-semibold text-primary mt-1">{professionalTitle}</p>
              </div>

              {/* Stat Boxes */}
              <div className="grid grid-cols-3 gap-3">
                <div className="border border-slate-100 p-3 rounded-xl bg-slate-50/50 text-center space-y-1">
                  <TeamOutlined className="text-primary text-base" />
                  <span className="text-sm font-extrabold text-slate-800 block">{athletesTrained}+</span>
                  <span className=" font-semibold text-slate-400 block leading-tight">Athletes Trained</span>
                </div>
                <div className="border border-slate-100 p-3 rounded-xl bg-slate-50/50 text-center space-y-1">
                  <TrophyOutlined className="text-primary text-base" />
                  <span className="text-sm font-extrabold text-slate-800 block">{yearsExperience}+</span>
                  <span className=" font-semibold text-slate-400 block leading-tight">Years Experience</span>
                </div>
                <div className="border border-slate-100 p-3 rounded-xl bg-slate-50/50 text-center space-y-1">
                  <LineChartOutlined className="text-primary text-base" />
                  <span className="text-sm font-extrabold text-slate-800 block">{trainingSessions}+</span>
                  <span className=" font-semibold text-slate-400 block leading-tight">Training Sessions</span>
                </div>
              </div>

              {/* Meet Your Coach */}
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-slate-800 m-0">Meet your coach</h4>
                <div className="bg-[#EBF7FF]/50 border border-[#D5EFFF]/40 rounded-2xl p-4  text-slate-600 leading-relaxed max-h-36 overflow-y-auto">
                  {shortBio}
                </div>
              </div>

              {/* Contact Information */}
              <div className="space-y-3 pt-2">
                <h4 className="text-sm font-bold text-slate-800 mb-3">Contact Information</h4>
                <div className="space-y-2.5">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-primary">
                      <PhoneOutlined />
                    </div>
                    <div>
                      <span className=" font-semibold text-slate-400 block">Phone</span>
                      <span className=" font-bold text-slate-700">{phoneNumber}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-primary">
                      <MailOutlined />
                    </div>
                    <div>
                      <span className=" font-semibold text-slate-400 block">Email</span>
                      <span className=" font-bold text-slate-700">{emailAddress}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-primary">
                      <EnvironmentOutlined />
                    </div>
                    <div>
                      <span className=" font-semibold text-slate-400 block">Location</span>
                      <span className=" font-bold text-slate-700 block max-w-[260px] truncate">{location}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

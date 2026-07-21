"use client";

import React, { useState } from "react";
import { Button, Card, Col, Row, Select, Modal, Input, Form, Upload, message, Spin, Empty } from "antd";
import { UploadOutlined, PlayCircleOutlined, MoreOutlined, CloseOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useGetPhotosOfCLientQuery, useGetVideosOfCLientQuery, useUploadPhotoForClientMutation, useUploadVideoForClientMutation } from "@/redux/features/admin/adminApi";

const { TextArea } = Input;

interface GalleryInfoProps {
  id: string;
}

export default function GalleryInfo({ id }: GalleryInfoProps) {
  const [mediaType, setMediaType] = useState<"photos" | "videos">("videos");
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadForm] = Form.useForm();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const { data: photos, isLoading: photosLoading } = useGetPhotosOfCLientQuery(id);
  const { data: videos, isLoading: videosLoading } = useGetVideosOfCLientQuery(id);

  const [uploadPhoto, { isLoading: isPhotoUploading }] = useUploadPhotoForClientMutation();
  const [uploadVideo, { isLoading: isVideoUploading }] = useUploadVideoForClientMutation();
  const isUploading = isPhotoUploading || isVideoUploading;

  const handleUploadSubmit = async (values: any) => {
    if (!selectedFile) {
      message.error("Please select a file to upload.");
      return;
    }

    const isVideo = selectedFile.type.startsWith("video");
    const fileField = isVideo ? "video" : "photo";

    const formData = new FormData();
    formData.append(
      "data",
      JSON.stringify({
        title: values.title,
        category: values.category || "TOTS",
        coachNote: values.note || "",
      })
    );
    formData.append(fileField, selectedFile);

    try {
      message.loading({ content: `Uploading ${isVideo ? "video" : "photo"}...`, key: "uploadMedia" });
      if (isVideo) {
        await uploadVideo({ id, data: formData }).unwrap();
      } else {
        await uploadPhoto({ id, data: formData }).unwrap();
      }
      message.success({ content: `${isVideo ? "Video" : "Photo"} uploaded successfully!`, key: "uploadMedia" });
      setUploadModalOpen(false);
      uploadForm.resetFields();
      setSelectedFile(null);
    } catch (err: any) {
      console.error(err);
      message.error({ content: err?.data?.message || `Failed to upload ${isVideo ? "video" : "photo"}.`, key: "uploadMedia" });
    }
  };

  const photoList = (photos?.data || []).map((item: any) => ({
    id: item.id || item._id,
    title: item.title || "Photo Item",
    date: item.createdAt ? dayjs(item.createdAt).format("MMMM D, YYYY") : "-",
    type: "photo" as const,
    url: item.url,
  }));

  const videoList = (videos?.data || []).map((item: any) => ({
    id: item.id || item._id,
    title: item.title || "Video Item",
    date: item.createdAt ? dayjs(item.createdAt).format("MMMM D, YYYY") : "-",
    type: "video" as const,
    url: item.url,
  }));

  const displayedItems = mediaType === "photos" ? photoList : videoList;
  const isLoading = mediaType === "photos" ? photosLoading : videosLoading;

  return (
    <div className="space-y-6">
      {/* Gallery Header toolbar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            onClick={() => setMediaType("videos")}
            className={`h-9 px-5 rounded-full font-semibold text-xs border-none shadow-none ${
              mediaType === "videos"
                ? "bg-primary! text-white!"
                : "bg-slate-100 text-slate-500 hover:text-primary!"
            }`}
          >
            Videos
          </Button>
          <Button
            onClick={() => setMediaType("photos")}
            className={`h-9 px-5 rounded-full font-semibold text-xs border-none shadow-none ${
              mediaType === "photos"
                ? "bg-primary! text-white!"
                : "bg-slate-100 text-slate-500 hover:text-primary!"
            }`}
          >
            Photos
          </Button>
        </div>
        <Button
          type="primary"
          icon={<UploadOutlined />}
          onClick={() => setUploadModalOpen(true)}
          className="h-10 rounded-xl px-5 font-semibold bg-primary! text-white! hover:bg-primary-dark! border-none"
        >
          Upload Video / photo
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Spin size="large" />
        </div>
      ) : displayedItems.length === 0 ? (
        <div className="flex items-center justify-center py-16 bg-white rounded-2xl border border-slate-100/50 shadow-sm">
          <Empty description={`No ${mediaType} found`} />
        </div>
      ) : (
        /* Cards Grid */
        <Row gutter={[20, 20]}>
          {displayedItems.map((item: any) => (
            <Col xs={24} sm={12} md={8} key={item.id}>
              <Card
                bordered={false}
                className="shadow-sm border border-slate-100 rounded-2xl overflow-hidden bg-white"
                styles={{ body: { padding: 0 } }}
              >
                {/* Thumbnail area */}
                <div className="aspect-[4/3] w-full bg-[#1e2230] relative flex items-center justify-center overflow-hidden">
                  <Button type="text" shape="circle" icon={<MoreOutlined className="text-white text-lg" />} className="absolute top-3 right-3 hover:bg-white/10 z-10" />
                  {item.type === "photo" ? (
                    <img src={item.url} alt={item.title} className="w-full h-full object-cover" />
                  ) : (
                    <video
                      src={item.url}
                      controls
                      preload="metadata"
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                {/* Text details */}
                <div className="p-4 space-y-0.5">
                  <h4 className="text-slate-800 font-bold text-base leading-snug">{item.title}</h4>
                  <p className="text-slate-400 text-xs">{item.date}</p>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      {/* UPLOAD GALLERY MODAL */}
      <Modal
        title={<span className="text-lg font-bold text-slate-800">Upload Video / photo</span>}
        open={uploadModalOpen}
        onCancel={() => {
          if (!isUploading) {
            setUploadModalOpen(false);
            setSelectedFile(null);
          }
        }}
        closable={!isUploading}
        maskClosable={!isUploading}
        footer={null}
        destroyOnClose
        centered
        className="modal-custom"
      >
        <Form form={uploadForm} layout="vertical" onFinish={handleUploadSubmit} className="pt-4 space-y-4">
          <Form.Item name="title" label={<span className="font-semibold text-slate-700">Title</span>} rules={[{ required: true, message: "Please input title" }]}>
            <Input placeholder="Write a title" className="h-11 rounded-xl" disabled={isUploading} />
          </Form.Item>
          <Form.Item name="note" label={<span className="font-semibold text-slate-700">Coach Note</span>}>
            <TextArea placeholder="Write a note" rows={4} className="rounded-xl" disabled={isUploading} />
          </Form.Item>
          <Form.Item name="category" label={<span className="font-semibold text-slate-700">Service Type</span>} initialValue="TOTS" rules={[{ required: true, message: "Please select service type" }]}>
            <Select
              className="h-11 select-custom"
              disabled={isUploading}
              options={[
                { value: "CLINIC", label: "Clinic" },
                { value: "MAIN_FLOOR", label: "Main Floor" },
                { value: "TOTS", label: "Tots" },
              ]}
            />
          </Form.Item>
          <Form.Item label={<span className="font-semibold text-slate-700">Upload</span>} required>
            {selectedFile ? (
              <div className="relative border border-slate-200 rounded-xl overflow-hidden bg-slate-50 p-2 flex items-center justify-center min-h-[160px]">
                <Button
                  type="primary"
                  danger
                  shape="circle"
                  icon={<CloseOutlined />}
                  size="small"
                  onClick={() => setSelectedFile(null)}
                  className="absolute top-2 right-2 z-10 shadow"
                  disabled={isUploading}
                />
                {selectedFile.type.startsWith("image") ? (
                  <img
                    src={URL.createObjectURL(selectedFile)}
                    alt="Upload Preview"
                    className="max-h-40 max-w-full object-contain rounded-lg"
                  />
                ) : selectedFile.type.startsWith("video") ? (
                  <video
                    src={URL.createObjectURL(selectedFile)}
                    controls
                    className="max-h-40 max-w-full object-contain rounded-lg"
                  />
                ) : (
                  <div className="text-slate-500 text-sm">{selectedFile.name}</div>
                )}
              </div>
            ) : (
              <Upload.Dragger
                accept="video/*,image/*"
                maxCount={1}
                beforeUpload={(file) => {
                  setSelectedFile(file);
                  return false;
                }}
                showUploadList={false}
                disabled={isUploading}
              >
                <div className="space-y-2 py-4">
                  <UploadOutlined className="text-2xl text-slate-400" />
                  <p className="text-sm text-slate-500 font-medium">Drag & drop or click to upload</p>
                </div>
              </Upload.Dragger>
            )}
          </Form.Item>
          <div className="flex justify-end gap-3 pt-2">
            <Button
              onClick={() => {
                setUploadModalOpen(false);
                setSelectedFile(null);
              }}
              className="h-11 rounded-xl px-5 font-semibold text-slate-500 bg-slate-100 hover:text-slate-700 border-none"
              disabled={isUploading}
            >
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={isUploading}
              className="h-11 rounded-xl px-5 font-semibold bg-primary! text-white! hover:bg-primary-dark! border-none shadow-none"
            >
              Upload
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}

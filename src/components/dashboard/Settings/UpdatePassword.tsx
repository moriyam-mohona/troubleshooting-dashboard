"use client";

import { useState } from "react";
import { App, Input } from "antd";
import { LoadingOutlined, LockOutlined } from "@ant-design/icons";
import { useChangePasswordMutation } from "@/redux/features/auth/authApi";
import {
  changePasswordSchema,
  getZodErrors,
  type ChangePasswordValues,
} from "@/lib/auth-schemas";
import { getErrorMessage } from "@/utils/getErrorMessage";

export default function UpdatePassword() {
  const [values, setValues] = useState<ChangePasswordValues>({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<
    Partial<Record<keyof ChangePasswordValues, string>>
  >({});

  const { message } = App.useApp();
  const [updatePassword, { isLoading }] = useChangePasswordMutation();

  const setField =
    (field: keyof ChangePasswordValues) =>
      (event: React.ChangeEvent<HTMLInputElement>) => {
        const nextValue = event.target.value;

        setValues((current) => ({ ...current, [field]: nextValue }));

        if (errors[field]) {
          setErrors((current) => ({ ...current, [field]: undefined }));
        }

        if (field === "newPassword" || field === "confirmPassword") {
          setErrors((current) => ({
            ...current,
            newPassword: undefined,
            confirmPassword: undefined,
          }));
        }
      };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const result = changePasswordSchema.safeParse(values);
    if (!result.success) {
      setErrors(
        getZodErrors(result.error) as Partial<
          Record<keyof ChangePasswordValues, string>
        >,
      );
      message.warning({
        content: "Please fix the highlighted fields and try again.",
        duration: 2.5,
      });
      return;
    }

    setErrors({});

    try {
      const response = await updatePassword({
        oldPassword: result.data.oldPassword,
        newPassword: result.data.newPassword,
      }).unwrap();

      const apiMessage =
        response?.message ||
        response?.data?.message ||
        "Password updated successfully.";

      if (response?.success) {
        message.success({
          content: apiMessage,
          duration: 2,
        });

        setValues({
          oldPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      } else {
        message.error({
          content: apiMessage,
          duration: 3,
        });
      }
    } catch (error) {
      message.error({
        content: getErrorMessage(error),
        duration: 3,
      });
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="w-full flex items-center gap-6 mb-12">
        <LockOutlined size={40} className="text-white text-2xl" />
        <div>
          <h2 className="text-[20px] sm:text-[22px] font-bold text-white">
            Change Password
          </h2>
          <p className="text-gray-400">
            Update your password from this setting page
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <label className="text-white font-semibold text-[14px]">
            Current Password
          </label>
          <Input.Password
            value={values.oldPassword}
            onChange={setField("oldPassword")}
            placeholder="Enter your current password"
            autoComplete="current-password"
            status={errors.oldPassword ? "error" : undefined}
            variant="borderless"
            prefix={<LockOutlined className="text-[#94a3b8] mr-1" />}
            className="h-12 rounded-xl text-[15px] focus-within:shadow-none w-full px-4"
          />
          {errors.oldPassword && (
            <small className="text-red-500 block mt-1">
              {errors.oldPassword}
            </small>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-primary font-semibold text-[14px]">
            New Password
          </label>
          <Input.Password
            value={values.newPassword}
            onChange={setField("newPassword")}
            placeholder="Enter your new password"
            autoComplete="new-password"
            status={errors.newPassword ? "error" : undefined}
            variant="borderless"
            prefix={<LockOutlined className="text-[#94a3b8] mr-1" />}
            className="h-12 rounded-xl text-[15px]  focus-within:shadow-none w-full px-4"
          />
          {errors.newPassword && (
            <small className="text-red-500 block mt-1">
              {errors.newPassword}
            </small>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-primary font-semibold text-[14px]">
            Confirm Password
          </label>
          <Input.Password
            value={values.confirmPassword}
            onChange={setField("confirmPassword")}
            placeholder="Confirm your new password"
            autoComplete="new-password"
            status={errors.confirmPassword ? "error" : undefined}
            variant="borderless"
            prefix={<LockOutlined className="text-[#94a3b8] mr-1" />}
            className="h-12 rounded-xl text-[15px]  focus-within:shadow-none w-full px-4"
          />
          {errors.confirmPassword && (
            <small className="text-red-500 block mt-1">
              {errors.confirmPassword}
            </small>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-60 h-12 bg-button-gradient border-none rounded-xl text-[15px] font-semibold shadow-md mt-4 cursor-pointer transition-all duration-200 hover:bg-[#1a1a2e] hover:shadow-lg disabled:opacity-75 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <LoadingOutlined className="text-lg" /> Updating...
            </>
          ) : (
            "Save Changes"
          )}
        </button>
      </div>
    </form>
  );
}

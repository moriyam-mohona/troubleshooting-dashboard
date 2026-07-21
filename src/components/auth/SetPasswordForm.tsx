"use client";

import { useState } from "react";
import {
  EyeOutlined,
  EyeInvisibleOutlined,
  LoadingOutlined,
} from "@ant-design/icons";
import {
  setPasswordSchema,
  getZodErrors,
  type SetPasswordValues,
} from "@/lib/auth-schemas";
import { useRouter, useSearchParams } from "next/navigation";
import { App } from "antd";
import { getErrorMessage } from "@/utils/getErrorMessage";

const base =
  "w-full h-12 px-4 pr-11 rounded-lg bg-white text-sm text-[#1a1040] placeholder:text-[#b0b0c8] outline-none transition-all duration-200 border border-gray-400/20";
const okCls = `${base} border-[rgba(145, 197, 60,0.12)] focus:border-primary focus:shadow-[0_0_0_3px_rgba(26, 35, 50,0.10)]`;
const errCls = `${base} border-red-400 focus:border-red-400 focus:shadow-[0_0_0_3px_rgba(239,68,68,0.10)]`;

export default function SetPasswordForm() {
  // const [values, setValues] = useState<SetPasswordValues>({
  //   newPassword: "",
  //   confirmPassword: "",
  // });
  // const [errors, setErrors] = useState<
  //   Partial<Record<keyof SetPasswordValues, string>>
  // >({});
  // const [show, setShow] = useState({ old: false, new: false, confirm: false });

  // const searchParams = useSearchParams();
  // const { message } = App.useApp();
  // const router = useRouter();
  // const token = searchParams.get("token") ?? "";

  // const [resetPassword, { isLoading }] = useResetPasswordMutation();

  // const set =
  //   (field: keyof SetPasswordValues) =>
  //     (e: React.ChangeEvent<HTMLInputElement>) => {
  //       setValues((v) => ({ ...v, [field]: e.target.value }));
  //       if (errors[field]) setErrors((err) => ({ ...err, [field]: undefined }));
  //     };

  // const toggleShow = (key: "old" | "new" | "confirm") =>
  //   setShow((s) => ({ ...s, [key]: !s[key] }));

  // const handleSubmit = async (e: React.FormEvent) => {
  //   e.preventDefault();
  //   const result = setPasswordSchema.safeParse(values);
  //   if (!result.success) {
  //     setErrors(
  //       getZodErrors(result.error) as Partial<
  //         Record<keyof SetPasswordValues, string>
  //       >,
  //     );
  //     message.warning({
  //       content: "Please fix the highlighted fields and try again.",
  //       duration: 2.5,
  //     });
  //     return;
  //   }

  //   if (!token) {
  //     message.error({
  //       content:
  //         "Reset token is missing. Please restart the forgot password flow.",
  //       duration: 3,
  //     });
  //     return;
  //   }

  //   setErrors({});

  //   try {
  //     const res = await resetPassword({
  //       newPassword: result.data.newPassword,
  //       token,
  //     }).unwrap();

  //     const apiMessage =
  //       res?.message || res?.data?.message || "Password reset successfully.";

  //     if (res?.success) {
  //       message.success({
  //         content: apiMessage,
  //         duration: 2,
  //       });
  //       router.push("/");
  //     } else {
  //       message.error({
  //         content: apiMessage,
  //         duration: 3,
  //       });
  //     }
  //   } catch (err) {
  //     console.error("❌ API Error:", err);
  //     message.error({
  //       content: getErrorMessage(err),
  //       duration: 3,
  //     });
  //   }
  // };

  return (
    // <div>
    //   <div className="mb-7">
    //     <h1 className="text-4xl font-semibold text-primary mb-2 leading-tight">
    //       Set Password
    //     </h1>
    //     <p className="text-base text-primary leading-relaxed">
    //       Your previous password has been reseted. Please set a new password for
    //       your account.
    //     </p>
    //   </div>

    //   <form onSubmit={handleSubmit} className="flex flex-col gap-4">
    //     {/* New Password */}
    //     <div className="flex flex-col gap-1">
    //       <label className="text-lg font-semibold text-primary">
    //         New Password
    //       </label>
    //       <div className="relative">
    //         <input
    //           type={show.new ? "text" : "password"}
    //           placeholder="Enter your new password"
    //           value={values.newPassword}
    //           onChange={set("newPassword")}
    //           className={errors.newPassword ? errCls : okCls}
    //         />
    //         <button
    //           type="button"
    //           onClick={() => toggleShow("new")}
    //           className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#b0b0c8] transition-colors"
    //         >
    //           {show.new ? <EyeInvisibleOutlined /> : <EyeOutlined />}
    //         </button>
    //       </div>
    //       {errors.newPassword && (
    //         <small style={{ color: "red", display: "block", marginTop: "4px" }}>
    //           {errors.newPassword}
    //         </small>
    //       )}
    //     </div>

    //     {/* Confirm Password */}
    //     <div className="flex flex-col gap-1">
    //       <label className="text-lg font-semibold text-primary">
    //         Confirm Password
    //       </label>
    //       <div className="relative">
    //         <input
    //           type={show.confirm ? "text" : "password"}
    //           placeholder="Enter your confirm password"
    //           value={values.confirmPassword}
    //           onChange={set("confirmPassword")}
    //           className={errors.confirmPassword ? errCls : okCls}
    //         />
    //         <button
    //           type="button"
    //           onClick={() => toggleShow("confirm")}
    //           className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#b0b0c8] transition-colors"
    //         >
    //           {show.confirm ? <EyeInvisibleOutlined /> : <EyeOutlined />}
    //         </button>
    //       </div>
    //       {errors.confirmPassword && (
    //         <small style={{ color: "red", display: "block", marginTop: "4px" }}>
    //           {errors.confirmPassword}
    //         </small>
    //       )}
    //     </div>

    //     <button
    //       type="submit"
    //       disabled={isLoading}
    //       className="w-full h-14 rounded-xl text-lg border-none cursor-pointer mt-2 shadow-[0_6px_20px_rgba(26, 35, 50,0.28)] transition-all duration-200 hover:shadow-[0_8px_28px_rgba(26, 35, 50,0.40)] hover:-translate-y-0.5 disabled:opacity-75 disabled:cursor-not-allowed disabled:translate-y-0 flex items-center justify-center gap-2 bg-button-gradient"
    //     >
    //       {isLoading ? (
    //         <>
    //           <LoadingOutlined className="text-lg" /> Saving password…
    //         </>
    //       ) : (
    //         "Continue"
    //       )}
    //     </button>
    //   </form>
    // </div>
    <div>

    </div>
  );
}

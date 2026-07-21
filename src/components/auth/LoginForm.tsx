"use client";

import { useState } from "react";
import Link from "next/link";
import { LoadingOutlined } from "@ant-design/icons";
import {
  getZodErrors,
  loginSchema,
  type LoginValues,
} from "@/lib/auth-schemas";
import Input from "@/components/ui/Input";
import {
  useLazyGetMeQuery,
  useLoginMutation,
} from "@/redux/features/auth/authApi";
import { App } from "antd";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { setUser } from "@/redux/features/auth/authSlice";
import { getErrorMessage } from "@/utils/getErrorMessage";

export default function LoginForm() {
  const { message } = App.useApp();
  const [values, setValues] = useState<LoginValues>({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<Partial<LoginValues>>({});

  const [login, { isLoading }] = useLoginMutation();
  const [getMe] = useLazyGetMeQuery();
  const router = useRouter();
  const dispatch = useDispatch();

  const set =
    (field: keyof LoginValues) => (e: React.ChangeEvent<HTMLInputElement>) => {
      setValues((v) => ({ ...v, [field]: e.target.value }));
      if (errors[field]) setErrors((err) => ({ ...err, [field]: undefined }));
    };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = loginSchema.safeParse(values);

    if (!result.success) {
      setErrors(getZodErrors(result.error) as Partial<LoginValues>);
      message.warning({
        content: "Please fix the highlighted fields and try again.",
        duration: 2.5,
      });
      return;
    }

    setErrors({});

    try {
      const res = await login(result.data).unwrap();

      const apiMessage =
        res?.message || res?.data?.message || "Login successful.";

      if (res?.success) {
        const accessToken: string | null = res?.data?.accessToken ?? null;
        const refreshToken: string | null = res?.data?.refreshToken ?? null;

        if (!accessToken || !refreshToken) {
          message.error({
            content:
              "Login succeeded but no tokens received. Please try again.",
            duration: 3,
          });
          return;
        }

        const meRes = await getMe({ accessToken }).unwrap();
        const meUser = meRes?.data;

        if (meUser) {
          dispatch(
            setUser({
              user: meUser,
              access_token: accessToken,
              refresh_token: refreshToken,
            }),
          );
          message.success({ content: apiMessage, duration: 2 });
          router.push("/admin/overview");
          // router.push("/");
        } else {
          message.error({
            content: "Could not load your profile. Please log in again.",
            duration: 3,
          });
        }
      } else {
        message.error({
          content: apiMessage,
          duration: 3,
        });
      }
    } catch (err) {
      console.error("❌ API Error:", err);
      message.error({
        content: getErrorMessage(err),
        duration: 3,
      });
    }
  };

  return (
    <div>
      <div className=" mb-7">
        <h1 className="text-center text-3xl font-semibold text-(--text-dark) mb-1.5 leading-tight">
          Welcome back
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Email */}
        <Input
          label="Email"
          type="email"
          placeholder="Enter your email"
          value={values.email}
          onChange={set("email")}
          error={errors.email}
        />

        {/* Password */}
        <div className="flex flex-col gap-1">
          <Input
            label="Password"
            type="password"
            placeholder="Enter your Password"
            value={values.password}
            onChange={set("password")}
            error={errors.password}
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="bg-button-gradient w-full h-14 rounded-xl text-lg border-none cursor-pointer mt-2 shadow-primary/50 transition-all duration-200 hover:shadow-[0_8px_28px_rgba(26, 35, 50,0.40)] hover:-translate-y-0.5 disabled:opacity-75 disabled:cursor-not-allowed disabled:translate-y-0 flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <LoadingOutlined className="text-lg" /> Logging in…
            </>
          ) : (
            "Log In"
          )}
        </button>
      </form>
    </div>
  );
}

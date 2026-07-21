// "use client";

// import { useRef, useState } from "react";
// import Link from "next/link";
// import { LeftOutlined, LoadingOutlined } from "@ant-design/icons";
// import { verifyCodeSchema, getZodErrors } from "@/lib/auth-schemas";
// import { useRouter, useSearchParams } from "next/navigation";
// import {
//   useLazyGetMeQuery,
//   useOtpMutation,
// } from "@/redux/features/auth/authApi";
// import { App } from "antd";
// import { getErrorMessage } from "@/utils/getErrorMessage";
// import { setUser } from "@/redux/features/auth/authSlice";
// import { useDispatch } from "react-redux";

export default function VerifyCodeForm() {
  // const searchParams = useSearchParams();
  // const { message } = App.useApp();

  // const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  // const [error, setError] = useState<string>("");
  // const refs = [
  //   useRef<HTMLInputElement>(null),
  //   useRef<HTMLInputElement>(null),
  //   useRef<HTMLInputElement>(null),
  //   useRef<HTMLInputElement>(null),
  //   useRef<HTMLInputElement>(null),
  //   useRef<HTMLInputElement>(null),
  // ];

  // const hasError = !!error;

  // const email = searchParams.get("email") ?? "";
  // const type = (searchParams.get("type") ?? "").toUpperCase();
  // const router = useRouter();
  // const dispatch = useDispatch();

  // const [verifyOtp, { isLoading }] = useOtpMutation();
  // const [getMe] = useLazyGetMeQuery();
  // const [isPending, setIsPending] = useState(false);

  // const handleChange =
  //   (idx: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
  //     const val = e.target.value.replace(/\D/g, "").slice(-1);
  //     const next = [...digits];
  //     next[idx] = val;
  //     setDigits(next);
  //     setError("");
  //     if (val && idx < 5) refs[idx + 1].current?.focus();
  //   };

  // const handleKeyDown =
  //   (idx: number) => (e: React.KeyboardEvent<HTMLInputElement>) => {
  //     if (e.key === "Backspace" && !digits[idx] && idx > 0)
  //       refs[idx - 1].current?.focus();
  //   };

  // const handlePaste = (e: React.ClipboardEvent) => {
  //   e.preventDefault();
  //   const pasted = e.clipboardData
  //     .getData("text")
  //     .replace(/\D/g, "")
  //     .slice(0, 6);
  //   const next = ["", "", "", "", "", ""];
  //   pasted.split("").forEach((ch, i) => {
  //     next[i] = ch;
  //   });
  //   setDigits(next);
  //   refs[Math.min(pasted.length, 5)].current?.focus();
  // };

  // const handleSubmit = async (e: React.FormEvent) => {
  //   e.preventDefault();
  //   const code = digits.join("");
  //   const result = verifyCodeSchema.safeParse({ code });
  //   if (!result.success) {
  //     setError(
  //       getZodErrors(result.error).code ||
  //       "Please enter the complete 6-digit code",
  //     );
  //     return;
  //   }
  //   setError("");

  //   const payload = { otp: result.data.code, email, type: type };

  //   setIsPending(true);
  //   try {
  //     const res = await verifyOtp(payload).unwrap();

  //     const apiMessage =
  //       res?.message || res?.data?.message || "Verification successful.";

  //     if (res?.success) {
  //       if (type === "FORGET_PASSWORD") {
  //         const resetToken: string | null =
  //           res?.data?.token ?? res?.data?.resetToken ?? null;

  //         if (!resetToken) {
  //           message.error({
  //             content:
  //               "Verification succeeded but reset token is missing. Please try again.",
  //             duration: 3,
  //           });
  //           return;
  //         }

  //         message.success({ content: apiMessage, duration: 2 });
  //         router.push(
  //           `/set-password?email=${encodeURIComponent(email)}&token=${encodeURIComponent(resetToken)}`,
  //         );
  //         return;
  //       }

  //       if (type === "EMAIL_VERIFICATION") {
  //         const accessToken: string | null = res?.data?.accessToken ?? null;
  //         const refreshToken: string | null = res?.data?.refreshToken ?? null;

  //         if (!accessToken || !refreshToken) {
  //           message.error({
  //             content:
  //               "Verification succeeded but login tokens are missing. Please log in manually.",
  //             duration: 3,
  //           });
  //           return;
  //         }

  //         const meRes = await getMe({ accessToken }).unwrap();
  //         const meUser = meRes?.data;

  //         if (!meUser) {
  //           message.error({
  //             content: "Could not load your profile. Please log in manually.",
  //             duration: 3,
  //           });
  //           return;
  //         }

  //         dispatch(
  //           setUser({
  //             user: meUser,
  //             access_token: accessToken,
  //             refresh_token: refreshToken,
  //           }),
  //         );
  //         message.success({ content: apiMessage, duration: 2 });
  //         router.push("/");
  //         return;
  //       }

  //       message.error({
  //         content: "Invalid verification type. Please restart the flow.",
  //         duration: 3,
  //       });
  //     } else {
  //       message.error({ content: apiMessage, duration: 3 });
  //     }
  //   } catch (err) {
  //     console.error("❌ API Error:", err);
  //     message.error({ content: getErrorMessage(err), duration: 3 });
  //   } finally {
  //     setIsPending(false);
  //   }
  // };

  return (
    <div>
      {/* <Link
        href="/forgot-password"
        className="inline-flex items-center gap-1.5 text-base font-semibold text-primary! no-underline hover:opacity-80 transition-opacity mb-5"
      >
        <LeftOutlined className="text-sm" /> Submit Email Again
      </Link>

      <div className="mb-7">
        <h1 className="text-4xl font-semibold text-primary mb-2 leading-tight">
          Verify Code
        </h1>
        <p className="text-base text-primary leading-relaxed">
          An authentication code has been sent to {email || "your email"}.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div>
          <label className="text-lg font-semibold text-[#1a1040] block mb-4">
            Enter Code
          </label>
          <div
            className="flex gap-1.5 sm:gap-2 md:gap-4 justify-center"
            onPaste={handlePaste}
          >
            {digits.map((digit, idx) => (
              <input
                key={idx}
                ref={refs[idx]}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={handleChange(idx)}
                onKeyDown={handleKeyDown(idx)}
                className="w-10 h-12 sm:w-12 sm:h-14 md:w-16 md:h-16 text-center text-lg md:text-xl font-bold rounded-xl md:rounded-2xl bg-primary text-white outline-none transition-all duration-200 caret-primary border-2"
                style={{
                  borderColor: hasError
                    ? "#f87171"
                    : digit
                      ? "#2686C3"
                      : "rgba(38, 134, 195, 0.18)",
                  boxShadow: hasError
                    ? "0 0 0 3px rgba(239,68,68,0.10)"
                    : digit
                      ? "0 0 0 3px rgba(38, 134, 195,0.10)"
                      : "none",
                }}
              />
            ))}
          </div>
          {error && (
            <small style={{ color: "red", display: "block", marginTop: "4px" }}>
              {error}
            </small>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading || isPending}
          className="w-full h-14 rounded-xl text-lg border-none cursor-pointer shadow-[0_6px_20px_rgba(26, 35, 50,0.28)] transition-all duration-200 hover:shadow-[0_8px_28px_rgba(26, 35, 50,0.40)] hover:-translate-y-0.5 disabled:opacity-75 disabled:cursor-not-allowed disabled:translate-y-0 flex items-center justify-center gap-2 bg-button-gradient"
        >
          {isLoading ? (
            <>
              <LoadingOutlined className="text-lg" /> Verifying…
            </>
          ) : (
            "Continue"
          )}
        </button>
      </form> */}
    </div>
  );
}

"use client";

import { EyeOutlined, EyeInvisibleOutlined } from "@ant-design/icons";
import { useState } from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

const base =
  "w-full h-12 px-4 rounded-xl bg-[var(--bg-surface)] text-base text-[var(--text-dark)] placeholder:text-slate-400 outline-none transition-all duration-200 border";
const okCls = `${base} border-slate-200 focus:border-[#2686C3] focus:shadow-[0_0_0_3px_rgba(38,134,195,0.15)]`;
const errCls = `${base} border-red-400 focus:border-red-400 focus:shadow-[0_0_0_3px_rgba(239,68,68,0.10)]`;

export default function Input({
  label,
  error,
  type = "text",
  ...props
}: InputProps) {
  const [showPass, setShowPass] = useState(false);
  const isPassword = type === "password";
  const currentType = isPassword && showPass ? "text" : type;

  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-medium text-(--text-dark)">
        {label}
      </label>

      <div className="relative">
        <input
          type={currentType}
          className={`${error ? errCls : okCls} ${isPassword ? "pr-11" : ""} ${props.className || ""}`}
          {...props}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPass(!showPass)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
          >
            {showPass ? <EyeInvisibleOutlined /> : <EyeOutlined />}
          </button>
        )}
      </div>

      {error && (
        <small style={{ color: "red", display: "block", marginTop: "4px" }}>
          {error}
        </small>
      )}
    </div>
  );
}

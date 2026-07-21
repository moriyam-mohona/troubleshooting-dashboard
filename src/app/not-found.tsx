"use client";

import Link from "next/link";
import { HomeOutlined } from "@ant-design/icons";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#0b1220] flex flex-col items-center justify-center p-6 text-center">
      {/* 404 Visual */}
      <div className="relative mb-8">
        <h1
          className="text-9xl md:text-[180px] font-extrabold m-0 leading-none tracking-tighter"
          style={{
            background: "linear-gradient(180deg, #e6eef8 0%, #94a3b8 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            filter: "drop-shadow(0px 10px 20px rgba(0, 0, 0, 0.35))",
          }}
        >
          404
        </h1>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full flex justify-center mt-4">
          <span className="bg-[var(--bg-surface)] px-4 py-2 rounded-full text-[#e6eef8] font-bold text-sm md:text-base tracking-widest uppercase shadow-md whitespace-nowrap border border-white/8">
            Page Not Found
          </span>
        </div>
      </div>

      {/* Message */}
      <h2 className="text-[#e6eef8] text-3xl md:text-4xl font-bold mb-4">
        Oops! You seem to be lost.
      </h2>
      <p className="text-white/60 text-[15px] md:text-lg max-w-md mx-auto mb-10 leading-relaxed">
        The page you are looking for might have been removed, had its name
        changed, or is temporarily unavailable.
      </p>

      {/* Action */}
      <Link href="/">
        <button
          className="flex items-center gap-2 px-8 py-3.5 rounded-xl font-semibold text-base transition-all hover:opacity-90 hover:scale-105 active:scale-95 shadow-[0_8px_20px_rgba(26, 35, 50,0.3)] border-none cursor-pointer"
          style={{
            background: "linear-gradient(180deg, #fffefe 0%, #373737 100%)",
            color: "#000000",
          }}
        >
          <HomeOutlined className="text-lg" />
          <span>Back to Homepage</span>
        </button>
      </Link>
    </div>
  );
}

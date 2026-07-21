"use client";

import Link from "next/link";
import { HomeOutlined } from "@ant-design/icons";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F3FAFF] flex flex-col items-center justify-center p-6 text-center">
      {/* 404 Visual */}
      <div className="relative mb-8">
        <h1
          className="text-primary/20 text-9xl md:text-[180px] font-extrabold m-0 leading-none tracking-tighter"

        >
          404
        </h1>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full flex justify-center mt-4">
          <span className="bg-[#1B772B]/10 px-4 py-2 rounded-full text-[#1B772B] font-bold text-sm md:text-base tracking-widest uppercase shadow-sm border border-[#1B772B]/20">
            Page Not Found
          </span>
        </div>
      </div>

      {/* Message */}
      <h2 className="text-primary text-3xl md:text-4xl font-bold mb-4">
        Oops! You seem to be lost.
      </h2>
      <p className="text-slate-500 text-[15px] md:text-lg  mx-auto mb-10 leading-relaxed">
        The page you are looking for might have been removed, had its name
        changed, or is temporarily unavailable.
      </p>

      {/* Action */}
      <Link href="/admin/overview">
        <button
          className="flex items-center gap-2 px-8 py-3.5 rounded-xl font-semibold text-base text-white transition-all hover:opacity-95 hover:scale-105 active:scale-95 shadow-[0_8px_20px_rgba(232,119,26,0.25)] border-none cursor-pointer bg-primary/80 text-white!"
        >
          <HomeOutlined className="text-lg" />
          <span>Back to Dashboard</span>
        </button>
      </Link>
    </div>
  );
}

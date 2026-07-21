"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export default function Preloader() {
  const [visible, setVisible] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const alreadyShown = sessionStorage.getItem("preloader-shown");
    if (alreadyShown) {
      setVisible(false);
      return;
    }

    const startFade = () => {
      sessionStorage.setItem("preloader-shown", "1");
      setFadeOut(true);
      setTimeout(() => setVisible(false), 500);
    };

    const minTimer = setTimeout(() => {
      if (document.readyState === "complete") {
        startFade();
      } else {
        window.addEventListener("load", startFade, { once: true });
      }
    }, 800);

    const maxTimer = setTimeout(startFade, 2500);

    return () => {
      clearTimeout(minTimer);
      clearTimeout(maxTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-9999 flex flex-col items-center justify-center bg-white text-slate-800"
      style={{
        opacity: fadeOut ? 0 : 1,
        transition: "opacity 0.5s ease-out",
        pointerEvents: fadeOut ? "none" : "all",
      }}
    >
      {/* Pulsing glow rings */}
      <div className="relative flex items-center justify-center mb-6">
        <div
          className="absolute rounded-full border border-[rgba(38,134,195,0.08)]"
          style={{
            width: 180,
            height: 180,
            animation: "preloaderPing 1.4s ease-in-out infinite",
          }}
        />
        <div
          className="absolute rounded-full border border-[rgba(38,134,195,0.04)]"
          style={{
            width: 140,
            height: 140,
            animation: "preloaderPing 1.4s ease-in-out infinite 0.4s",
          }}
        />
        {/* Logo */}
        <div style={{ animation: "preloaderPulse 1.4s ease-in-out infinite" }}>
          <Image
            src="/logo.png"
            alt="Train And Maintain"
            width={100}
            height={100}
            className="object-contain relative z-10"
            priority
          />
        </div>
      </div>

      {/* Loading dots */}
      <div className="flex gap-2 mt-4">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-2 h-2 rounded-full"
            style={{
              background: "linear-gradient(180deg, #2686C3, #1c689b)",
              animation: `preloaderDot 0.9s ease-in-out ${i * 0.18}s infinite`,
            }}
          />
        ))}
      </div>

      <style>{`
        @keyframes preloaderPing {
          0% { transform: scale(0.85); opacity: 0.35; }
          50% { transform: scale(1.1); opacity: 0.08; }
          100% { transform: scale(0.85); opacity: 0.35; }
        }
        @keyframes preloaderPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        @keyframes preloaderDot {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.3; }
          40% { transform: translateY(-8px); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

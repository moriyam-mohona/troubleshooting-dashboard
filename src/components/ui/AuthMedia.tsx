"use client";

import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { selectCurrentToken } from "@/redux/features/auth/authSlice";
import { PictureOutlined, PlayCircleOutlined } from "@ant-design/icons";

interface AuthMediaProps {
  src: string;
  mediaType: "IMAGE" | "VIDEO";
  /** Tailwind classes applied to the outermost wrapper */
  className?: string;
  /** Show playback controls (VIDEO in detail modal) */
  controls?: boolean;
  /** Overlay a play-circle icon on video thumbnails */
  showPlayOverlay?: boolean;
}

/* ─── Shimmer skeleton ─── */
function Skeleton({
  mediaType,
  className,
}: {
  mediaType: "IMAGE" | "VIDEO";
  className: string;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-lg bg-slate-100 ${className}`}
      aria-label="Loading media…"
    >
      {/* animated shimmer sweep */}
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.4s_infinite] bg-gradient-to-r from-transparent via-slate-200 to-transparent" />

      {/* centred icon hint */}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
        {mediaType === "IMAGE" ? (
          <PictureOutlined className="text-3xl text-slate-300" />
        ) : (
          <PlayCircleOutlined className="text-3xl text-slate-300" />
        )}
        <span className="text-[11px] text-slate-400 tracking-wide">
          Loading…
        </span>
      </div>
    </div>
  );
}

/**
 * Fetches an image or video with the Bearer token from Redux state,
 * then renders it via a blob URL — bypassing the browser's inability
 * to attach custom headers to <img>/<video> src requests.
 *
 * Loading   → full-size shimmer skeleton (matches the final media size)
 * Success   → real <img> / <video>
 * Error     → muted placeholder with icon
 */
export default function AuthMedia({
  src,
  mediaType,
  className = "",
  controls = false,
  showPlayOverlay = false,
}: AuthMediaProps) {
  const token = useSelector(selectCurrentToken);

  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    if (!src) return;

    let objectUrl: string | null = null;
    let cancelled = false;

    const fetchMedia = async () => {
      setLoading(true);
      setErrored(false);
      setBlobUrl(null);

      try {
        const headers: HeadersInit = {};
        if (token) headers["authorization"] = token;

        const res = await fetch(src, { headers });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const blob = await res.blob();
        if (cancelled) return;

        objectUrl = URL.createObjectURL(blob);
        setBlobUrl(objectUrl);
      } catch {
        if (!cancelled) setErrored(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchMedia();

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, token]);

  /* ── Loading ── */
  if (loading) {
    return <Skeleton mediaType={mediaType} className={className} />;
  }

  /* ── Error ── */
  if (errored || !blobUrl) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-1 rounded-lg bg-slate-100 ${className}`}
      >
        <PictureOutlined className="text-2xl text-slate-400" />
        <span className="text-[10px] text-slate-400">Failed to load</span>
      </div>
    );
  }

  /* ── Image ── */
  if (mediaType === "IMAGE") {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={blobUrl}
        alt="media"
        className={`rounded-lg bg-slate-100 object-cover ${className}`}
      />
    );
  }

  /* ── Video ── */
  return (
    <div
      className={`relative overflow-hidden rounded-lg bg-slate-100 ${className}`}
    >
      <video
        src={blobUrl}
        controls={controls}
        preload="metadata"
        muted={!controls}
        playsInline
        className="h-full w-full rounded-lg object-cover"
      />
      {showPlayOverlay && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/30">
          <PlayCircleOutlined className="text-4xl text-white/80 drop-shadow-lg" />
        </div>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#0b1220] text-[#e6eef8] flex items-center justify-center p-6">
        <div className="max-w-xl w-full rounded-3xl border border-white/8 bg-(--bg-surface) p-8 shadow-[0_12px_40px_rgba(0,0,0,0.55)] text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50 mb-3">
            Application Error
          </p>
          <h1 className="text-3xl md:text-4xl font-bold mb-3">
            Something went wrong
          </h1>
          <p className="text-white/60 mb-8 leading-relaxed">
            The app hit an unexpected error. You can try again or go back to the
            homepage.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => reset()}
              className="px-6 py-3 rounded-xl font-semibold bg-[linear-gradient(180deg,#fffefe_0%,#373737_100%)] text-black hover:opacity-90 transition-opacity"
            >
              Try again
            </button>
            <Link
              href="/admin/overview"
              className="px-6 py-3 rounded-xl font-semibold border border-white/10 bg-white/5 hover:bg-white/8 transition-colors"
            >
              Go home
            </Link>
          </div>
          <p className="mt-6 text-xs text-white/35 break-all">
            {error.message}
          </p>
        </div>
      </body>
    </html>
  );
}

export default function DashboardLoading() {
  return (
    <div className="flex flex-col gap-6 animate-pulse">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <div className="h-8 w-44 rounded-xl bg-[rgba(255,255,255,0.08)]" />
        <div className="h-4 w-72 rounded-lg bg-[rgba(255,255,255,0.04)]" />
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="bg-[var(--bg-surface)] rounded-2xl p-5 flex items-center gap-4 border border-white/6 h-24"
          >
            <div className="w-14 h-14 rounded-2xl bg-[rgba(255,255,255,0.06)] shrink-0" />
            <div className="flex-1 flex flex-col gap-2">
              <div className="h-6 w-20 rounded-lg bg-[rgba(255,255,255,0.08)]" />
              <div className="h-3 w-24 rounded bg-[rgba(255,255,255,0.04)]" />
            </div>
          </div>
        ))}
      </div>

      {/* Content row */}
      <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-4">
        <div className="bg-[var(--bg-surface)] rounded-2xl p-6 border border-white/6 h-75 flex flex-col gap-4">
          <div className="h-5 w-36 rounded-lg bg-[rgba(255,255,255,0.08)]" />
          <div className="flex-1 rounded-xl bg-[rgba(255,255,255,0.04)]" />
        </div>
        <div className="bg-[var(--bg-surface)] rounded-2xl p-6 border border-white/6 h-75 flex flex-col gap-4">
          <div className="h-5 w-36 rounded-lg bg-[rgba(255,255,255,0.08)]" />
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex gap-3 items-center">
              <div className="w-8 h-8 rounded-full bg-[rgba(255,255,255,0.06)] shrink-0" />
              <div className="flex-1 h-4 rounded-lg bg-[rgba(255,255,255,0.04)]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

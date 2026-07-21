export default function AuthLoading() {
  return (
    <div className="w-full max-w-2xl animate-pulse">
      {/* Title */}
      <div className="mb-8 flex flex-col gap-3">
        <div className="h-9 w-48 rounded-xl bg-[rgba(255,255,255,0.08)]" />
        <div className="h-4 w-64 rounded-lg bg-[rgba(255,255,255,0.04)]" />
      </div>
      {/* Fields */}
      <div className="flex flex-col gap-5">
        {[1, 2].map((i) => (
          <div key={i} className="flex flex-col gap-1.5">
            <div className="h-4 w-20 rounded bg-[rgba(255,255,255,0.08)]" />
            <div className="h-12 w-full rounded-xl bg-[rgba(255,255,255,0.04)]" />
          </div>
        ))}
        <div className="h-12 w-full rounded-xl bg-[rgba(255,255,255,0.08)] mt-1" />
      </div>
      <div className="h-4 w-48 rounded mx-auto mt-6 bg-[rgba(255,255,255,0.04)]" />
    </div>
  );
}

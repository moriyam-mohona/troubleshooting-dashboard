import Image from "next/image";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      {/* ── Right Panel: Form card ── */}
      <div className="bg-primary/10 min-w-2xl p-6 rounded-2xl">
        {/* Mobile logo */}
        <div className="w-full flex flex-col justify-center items-center">
          <Image
            src="/logo.png"
            alt="Train And Maintain"
            width={94}
            height={94}
            className="object-contain"
          />
        </div>
        {/* Card */}
        <div className="pt-6">{children}</div>
      </div>
    </div>
  );
}

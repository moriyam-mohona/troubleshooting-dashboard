import Image from "next/image";
import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex bg-white">
      {/* ── Left Panel: Brand ── */}
      <div className="hidden lg:flex w-[45%] xl:w-1/2 relative bg-white items-center justify-center p-12 overflow-hidden">
        <div className="relative z-10 flex flex-col items-center text-center gap-5 max-w-sm">
          <Image
            src="/logo.png"
            alt="PPMO Ecosystem"
            width={620}
            height={620}
            className="object-contain w-130 xl:w-150 h-auto"
            priority
          />
        </div>
      </div>

      {/* ── Right Panel: Form card ── */}
      <div className="flex-1 flex items-center justify-center p-6 bg-white relative overflow-y-auto">
        {/* Mobile logo */}
        <Link
          href="/"
          className="absolute top-5 left-5 lg:hidden no-underline z-10"
        >
          <Image
            src="/logo.png"
            alt="PPMO Ecosystem"
            width={64}
            height={64}
            className="object-contain"
          />
        </Link>

        {/* Card */}
        <div
          className="w-full h-full flex items-center justify-center rounded-[24px] px-8 sm:px-10 py-10"
          style={{
            background: "linear-gradient(145deg, #fef5fb 0%, #faf0fc 100%)",
          }}
        >
          <div className="max-w-2xl w-full">{children}</div>
        </div>
      </div>
    </div>
  );
}

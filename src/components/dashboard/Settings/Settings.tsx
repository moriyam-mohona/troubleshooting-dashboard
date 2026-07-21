import UpdatePassword from "./UpdatePassword";

export default function Settings() {
  return (
    <div className="py-4 md:py-6 max-w-200! mx-auto">
      <div className="bg-[#1A1A1A] rounded-2xl p-6 lg:p-8 shadow-[0_2px_14px_rgba(26,35,50,0.04)] border border-gray-100/20">
        <UpdatePassword />
      </div>
    </div>
  );
}

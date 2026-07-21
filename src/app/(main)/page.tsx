import LoginForm from "@/components/auth/LoginForm";
import type { Metadata } from "next";

export const revalidate = 3600; // ISR: regenerate every hour

export const metadata: Metadata = {
  title: "Home",
  description:
    "Hope Foundation is dedicated to uplifting communities through scholarships, charitable giving, and the annual Memorial Walk. Donate today and make a difference.",
  openGraph: {
    title: "Hope Foundation — Changing Lives, One Heart at a Time",
    description:
      "Join our mission to uplift communities through charity, scholarship, and compassion.",
    url: "/",
  },
};

export default function HomePage() {
  return (
    <div className="">
      <LoginForm />
    </div>
  );
}

import UserDetail from "@/components/dashboard/Users/UsersDetails/UserDetail";
import { ClientPageRoot } from "next/dist/client/components/client-page";

interface UserDetailsPageProps {
  params: Promise<{ id: string }>;
}

export default async function UserDetailsPage({
  params,
}: UserDetailsPageProps) {
  const { id } = await params;

  console.log(id)

  return (
    <div className="p-6">
      <UserDetail id={id} />
    </div>
  );
}

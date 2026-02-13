import { loadProfileAction } from "@/features/user";
import { ProfileForms } from "@/features/user";

export default async function AccountProfilePage() {
  const profileResult = await loadProfileAction();

  if (profileResult.status === "error") {
    return <p className="text-sm text-red-500">{profileResult.message}</p>;
  }

  return <ProfileForms profile={profileResult.profile} />;
}

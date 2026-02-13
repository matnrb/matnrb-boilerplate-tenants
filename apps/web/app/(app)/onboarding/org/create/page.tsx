import { OrgCreateForm } from "@/features/org";
import { api } from "@/trpc/server";
import { redirect } from "next/navigation";

export default async function CreateOrgPage() {
  try {
    await api.user.me();
  } catch {
    redirect("/auth/login");
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-md">
        <OrgCreateForm />
      </div>
    </main>
  );
}

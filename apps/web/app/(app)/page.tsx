import { redirect } from "next/navigation";

import { api } from "@/trpc/server";

export default async function Dashboard() {
  try {
    const user = await api.user.me();
    if (!user.activeOrgId) {
      redirect("/onboarding/org");
    }
  } catch {
    redirect("/auth/login");
  }

  return <div>hello world</div>;
}

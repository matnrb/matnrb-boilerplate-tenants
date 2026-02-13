import { redirect } from "next/navigation";

import { api } from "@/trpc/server";
import { AccountNav } from "./account-nav";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const me = await api.user.me();

  if (!me.activeOrgId) {
    redirect("/onboarding/org");
  }

  return (
    <main className="flex min-h-screen flex-col gap-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">
          Account Settings
        </h1>
      </div>
      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <AccountNav />
        <section className="space-y-6">{children}</section>
      </div>
    </main>
  );
}

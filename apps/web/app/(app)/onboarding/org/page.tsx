import Link from "next/link";

import { OrgInviteList } from "@/features/org";
import { api } from "@/trpc/server";
import { Button } from "@workspace/ui/components/button";
import { redirect } from "next/navigation";

export default async function OrgOnboardingPage() {
  let inviteItems = [];
  try {
    inviteItems = await api.user.getInvites();
  } catch {
    redirect("/auth/login");
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6">
      <div className="w-full max-w-xl space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight">
            Join or create your organization
          </h1>
          <p className="text-sm text-muted-foreground">
            Accept an invite or create a new organization to continue.
          </p>
        </div>
        <OrgInviteList invites={inviteItems} />
        <div className="flex justify-center">
          <Button asChild>
            <Link href="/onboarding/org/create">Create organization</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}

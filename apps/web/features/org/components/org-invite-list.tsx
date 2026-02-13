"use client";

import { useState, useTransition } from "react";

import { Button } from "@workspace/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
import { useRouter } from "next/navigation";
import { acceptInviteAction } from "../actions/org-invite.actions";

export type OrgInviteListItem = {
  id: string;
  token: string;
  role: string;
  expiresAt: string;
  organizationName: string | null;
};

type OrgInviteListProps = {
  invites: OrgInviteListItem[];
};

export function OrgInviteList({ invites }: OrgInviteListProps) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleJoin = (token: string) => {
    setError(null);

    startTransition(async () => {
      const formData = new FormData();
      formData.set("token", token);
      const result = await acceptInviteAction(formData);
      if (result.status === "error") {
        setError(result.message);
        return;
      }

      router.push("/");
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Invitations</CardTitle>
        <CardDescription>
          Accept an invite to join an organization.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {invites.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No pending invitations.
          </p>
        ) : (
          <div className="space-y-2">
            {invites.map((invite) => (
              <div
                key={invite.id}
                className="flex flex-col gap-2 rounded-md border px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-medium">
                    {invite.organizationName ?? "Organization"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Role: {invite.role}
                  </p>
                </div>
                <Button
                  onClick={() => handleJoin(invite.token)}
                  disabled={isPending}
                >
                  {isPending ? "Joining..." : "Join"}
                </Button>
              </div>
            ))}
          </div>
        )}
        {error ? <p className="text-sm text-red-500">{error}</p> : null}
      </CardContent>
    </Card>
  );
}

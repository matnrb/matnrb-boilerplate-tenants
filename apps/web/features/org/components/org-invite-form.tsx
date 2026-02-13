"use client";

import { useState, useTransition } from "react";

import { createInviteAction } from "../actions/org-invite.actions";
import { Button } from "@workspace/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@workspace/ui/components/native-select";

export function OrgInviteForm() {
  const [status, setStatus] = useState<
    | { type: "error"; message: string }
    | { type: "success"; token: string; email: string; role: string }
    | null
  >(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      const result = await createInviteAction(formData);
      if (result.status === "error") {
        setStatus({ type: "error", message: result.message });
        return;
      }

      setStatus({
        type: "success",
        token: result.token,
        email: result.email,
        role: result.role,
      });
      form.reset();
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Invite teammates</CardTitle>
        <CardDescription>
          Send an invite code to add someone to your team.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-3 md:grid-cols-[1fr_180px_auto] md:items-end">
            <div className="grid gap-2">
              <Label htmlFor="invite-email">Email</Label>
              <Input
                id="invite-email"
                name="email"
                type="email"
                placeholder="teammate@example.com"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="invite-role">Role</Label>
              <NativeSelect id="invite-role" name="role" defaultValue="member">
                <NativeSelectOption value="member">Member</NativeSelectOption>
                <NativeSelectOption value="viewer">Viewer</NativeSelectOption>
                <NativeSelectOption value="admin">Admin</NativeSelectOption>
              </NativeSelect>
            </div>
            <Button type="submit" disabled={isPending} className="w-full md:w-auto">
              {isPending ? "Creating..." : "Create invite"}
            </Button>
          </div>
          {status?.type === "error" ? (
            <p className="text-sm text-red-500">{status.message}</p>
          ) : null}
          {status?.type === "success" ? (
            <div className="rounded-md border p-3 text-xs text-muted-foreground">
              <p>
                Invite created for {status.email} ({status.role}).
              </p>
              <p className="mt-2 font-mono break-all">{status.token}</p>
            </div>
          ) : null}
        </form>
      </CardContent>
    </Card>
  );
}

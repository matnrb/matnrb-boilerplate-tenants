import { OrgInviteForm } from "@/features/org";
import { api } from "@/trpc/server";
import { Badge } from "@workspace/ui/components/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
import { Button } from "@workspace/ui/components/button";

export default async function AccountTeamPage() {
  const [members, invites] = await Promise.all([
    api.org.getMemberships(),
    api.org.getOpenInvites(),
  ]);

  return (
    <>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle>Team</CardTitle>
          <CardDescription>
            Manage team members in this organization.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 pt-2 pb-4">
          {members.length === 0 ? (
            <p className="text-sm text-muted-foreground">No members yet.</p>
          ) : (
            <div className="space-y-2">
              {members.map((member) => (
                <div
                  key={member.userId}
                  className="flex flex-col gap-2 rounded-md border px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm font-medium">{member.displayName}</p>
                    <p className="text-xs text-muted-foreground">
                      Joined {new Date(member.joinedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge variant="secondary" className="capitalize">
                    {member.role}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
        <CardFooter className="flex items-center justify-end border-t bg-muted/30 py-6">
          <Button variant="secondary" type="button">
            Manage team
          </Button>
        </CardFooter>
      </Card>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle>Open invites</CardTitle>
          <CardDescription>
            Pending invitations for this organization.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 pt-2 pb-4">
          {invites.length === 0 ? (
            <p className="text-sm text-muted-foreground">No open invites.</p>
          ) : (
            <div className="space-y-2">
              {invites.map((invite) => (
                <div
                  key={invite.id}
                  className="flex flex-col gap-2 rounded-md border px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm font-medium">{invite.email}</p>
                    <p className="text-xs text-muted-foreground">
                      Expires {new Date(invite.expiresAt).toLocaleString()}
                    </p>
                  </div>
                  <Badge variant="secondary" className="capitalize">
                    {invite.role}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
        <CardFooter className="flex items-center justify-end border-t bg-muted/30 py-6">
          <Button variant="secondary" type="button">
            Review invites
          </Button>
        </CardFooter>
      </Card>
      <OrgInviteForm />
    </>
  );
}

"use client";

import { useState, useTransition } from "react";

import {
  updateAddressAction,
  updateEmailAction,
  updateNameAction,
  updatePhoneAction,
  type ProfileActionResult,
} from "../actions/user-profile.actions";
import type { UserProfile } from "../types/profile.types";
import { Button } from "@workspace/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";

function useProfileFormState() {
  const [status, setStatus] = useState<ProfileActionResult | null>(null);
  const [isPending, startTransition] = useTransition();

  const runAction = (action: () => Promise<ProfileActionResult>) => {
    setStatus(null);
    startTransition(async () => {
      const result = await action();
      setStatus(result);
    });
  };

  return { status, isPending, runAction };
}

export function ProfileForms({ profile }: { profile: UserProfile }) {
  const nameState = useProfileFormState();
  const emailState = useProfileFormState();
  const addressState = useProfileFormState();
  const phoneState = useProfileFormState();

  return (
    <div className="grid gap-6">
      <Card>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const formData = new FormData(event.currentTarget);
            nameState.runAction(() =>
              updateNameAction({
                fullName: String(formData.get("fullName") ?? ""),
              }),
            );
          }}
        >
          <CardHeader className="pb-2">
            <CardTitle>Display name</CardTitle>
            <CardDescription>
              Please enter your full name, or a display name you are
              comfortable with.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 pt-2 pb-4">
            <div className="grid gap-2">
              <Label htmlFor="fullName">Name</Label>
              <Input
                id="fullName"
                name="fullName"
                defaultValue={profile.fullName ?? ""}
                placeholder="Your name"
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t bg-muted/30 py-6">
            <div className="text-sm text-muted-foreground">
              {nameState.status?.status === "error"
                ? nameState.status.message
                : nameState.status?.status === "success"
                  ? "Saved."
                  : "Please use 120 characters at maximum."}
            </div>
            <Button type="submit" disabled={nameState.isPending}>
              {nameState.isPending ? "Saving..." : "Save"}
            </Button>
          </CardFooter>
        </form>
      </Card>

      <Card>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const formData = new FormData(event.currentTarget);
            emailState.runAction(() =>
              updateEmailAction({
                email: String(formData.get("email") ?? ""),
              }),
            );
          }}
        >
          <CardHeader className="pb-2">
            <CardTitle>Email address</CardTitle>
            <CardDescription>
              Update the email used to sign in to your account.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 pt-2 pb-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                defaultValue={profile.email ?? ""}
                placeholder="you@example.com"
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t bg-muted/30 py-6">
            <div className="text-sm text-muted-foreground">
              {emailState.status?.status === "error"
                ? emailState.status.message
                : emailState.status?.status === "success"
                  ? "Saved."
                  : "We will send a verification email after saving."}
            </div>
            <Button type="submit" disabled={emailState.isPending}>
              {emailState.isPending ? "Saving..." : "Save"}
            </Button>
          </CardFooter>
        </form>
      </Card>

      <Card>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const formData = new FormData(event.currentTarget);
            addressState.runAction(() =>
              updateAddressAction({
                addressLine1: String(formData.get("addressLine1") ?? ""),
                addressLine2: String(formData.get("addressLine2") ?? "") || null,
                city: String(formData.get("city") ?? ""),
                region: String(formData.get("region") ?? ""),
                postalCode: String(formData.get("postalCode") ?? ""),
                countryCode: String(formData.get("countryCode") ?? ""),
              }),
            );
          }}
        >
          <CardHeader className="pb-2">
            <CardTitle>Mailing address</CardTitle>
            <CardDescription>
              Keep your address up to date for account communications.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 pt-2 pb-4">
            <div className="grid gap-2">
              <Label htmlFor="addressLine1">Address line 1</Label>
              <Input
                id="addressLine1"
                name="addressLine1"
                defaultValue={profile.addressLine1 ?? ""}
                placeholder="Street address"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="addressLine2">Address line 2</Label>
              <Input
                id="addressLine2"
                name="addressLine2"
                defaultValue={profile.addressLine2 ?? ""}
                placeholder="Apt, suite, etc."
              />
            </div>
            <div className="grid gap-2 md:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  name="city"
                  defaultValue={profile.city ?? ""}
                  placeholder="City"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="region">Region</Label>
                <Input
                  id="region"
                  name="region"
                  defaultValue={profile.region ?? ""}
                  placeholder="State/Province"
                />
              </div>
            </div>
            <div className="grid gap-2 md:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="postalCode">Postal code</Label>
                <Input
                  id="postalCode"
                  name="postalCode"
                  defaultValue={profile.postalCode ?? ""}
                  placeholder="Postal code"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="countryCode">Country code</Label>
                <Input
                  id="countryCode"
                  name="countryCode"
                  defaultValue={profile.countryCode ?? ""}
                  placeholder="US"
                />
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t bg-muted/30 py-6">
            <div className="text-sm text-muted-foreground">
              {addressState.status?.status === "error"
                ? addressState.status.message
                : addressState.status?.status === "success"
                  ? "Saved."
                  : "Please provide your full mailing address."}
            </div>
            <Button type="submit" disabled={addressState.isPending}>
              {addressState.isPending ? "Saving..." : "Save"}
            </Button>
          </CardFooter>
        </form>
      </Card>

      <Card>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const formData = new FormData(event.currentTarget);
            phoneState.runAction(() =>
              updatePhoneAction({
                phone: String(formData.get("phone") ?? ""),
              }),
            );
          }}
        >
          <CardHeader className="pb-2">
            <CardTitle>Phone number</CardTitle>
            <CardDescription>
              Add a phone number for account recovery and alerts.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 pt-2 pb-4">
            <div className="grid gap-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                name="phone"
                defaultValue={profile.phone ?? ""}
                placeholder="+1 (555) 123-4567"
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t bg-muted/30 py-6">
            <div className="text-sm text-muted-foreground">
              {phoneState.status?.status === "error"
                ? phoneState.status.message
                : phoneState.status?.status === "success"
                  ? "Saved."
                  : "Use an international format if possible."}
            </div>
            <Button type="submit" disabled={phoneState.isPending}>
              {phoneState.isPending ? "Saving..." : "Save"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

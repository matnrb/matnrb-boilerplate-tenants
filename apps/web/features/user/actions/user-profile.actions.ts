"use server";

import { z } from "zod";

import { createServerClient } from "@workspace/db";
import { getProfile, updateProfile } from "../services/user-profile.service";

export type ProfileActionResult =
  | { status: "success" }
  | { status: "error"; message: string };

export type ProfileLoadResult =
  | { status: "success"; profile: Awaited<ReturnType<typeof getProfile>> }
  | { status: "error"; message: string };

const nameSchema = z.object({
  fullName: z.string().trim().min(2, "Name is required").max(120),
});

const emailSchema = z.object({
  email: z.string().email("Valid email is required"),
});

const addressSchema = z.object({
  addressLine1: z.string().trim().min(2, "Address is required").max(200),
  addressLine2: z.string().trim().max(200).optional().nullable(),
  city: z.string().trim().min(2, "City is required").max(120),
  region: z.string().trim().min(1, "Region is required").max(80),
  postalCode: z.string().trim().min(2, "Postal code is required").max(20),
  countryCode: z.string().trim().min(2, "Country code is required").max(2),
});

const phoneSchema = z.object({
  phone: z.string().trim().min(5, "Phone is required").max(40),
});

export async function loadProfileAction(): Promise<ProfileLoadResult> {
  const supabase = await createServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { status: "error", message: "You must be signed in." };
  }

  try {
    const profile = await getProfile(user.id);
    return { status: "success", profile };
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Failed to load profile",
    };
  }
}

export async function updateNameAction(
  input: { fullName: string },
): Promise<ProfileActionResult> {
  const parsed = nameSchema.safeParse(input);
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.errors[0]?.message ?? "Invalid name",
    };
  }

  return updateUserProfileFields({ fullName: parsed.data.fullName });
}

export async function updateEmailAction(
  input: { email: string },
): Promise<ProfileActionResult> {
  const parsed = emailSchema.safeParse(input);
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.errors[0]?.message ?? "Invalid email",
    };
  }

  const supabase = await createServerClient();
  const { error } = await supabase.auth.updateUser({
    email: parsed.data.email,
  });

  if (error) {
    return { status: "error", message: error.message };
  }

  return updateUserProfileFields({});
}

export async function updateAddressAction(
  input: {
    addressLine1: string;
    addressLine2?: string | null;
    city: string;
    region: string;
    postalCode: string;
    countryCode: string;
  },
): Promise<ProfileActionResult> {
  const parsed = addressSchema.safeParse(input);
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.errors[0]?.message ?? "Invalid address",
    };
  }

  return updateUserProfileFields({
    addressLine1: parsed.data.addressLine1,
    addressLine2: parsed.data.addressLine2 ?? null,
    city: parsed.data.city,
    region: parsed.data.region,
    postalCode: parsed.data.postalCode,
    countryCode: parsed.data.countryCode,
  });
}

export async function updatePhoneAction(
  input: { phone: string },
): Promise<ProfileActionResult> {
  const parsed = phoneSchema.safeParse(input);
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.errors[0]?.message ?? "Invalid phone",
    };
  }

  return updateUserProfileFields({ phone: parsed.data.phone });
}

async function updateUserProfileFields(
  updates: Partial<
    Parameters<typeof updateProfile>[1] & {
      fullName?: string;
      addressLine1?: string | null;
      addressLine2?: string | null;
      city?: string;
      region?: string;
      postalCode?: string;
      countryCode?: string;
      phone?: string;
    }
  >,
): Promise<ProfileActionResult> {
  const supabase = await createServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { status: "error", message: "You must be signed in." };
  }

  try {
    await updateProfile(user.id, updates);
    return { status: "success" };
  } catch (error) {
    return {
      status: "error",
      message:
        error instanceof Error ? error.message : "Failed to update profile",
    };
  }
}

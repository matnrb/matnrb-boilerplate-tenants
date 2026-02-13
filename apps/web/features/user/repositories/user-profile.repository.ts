import { createServerClient } from "@workspace/db";

import type { UserProfile } from "../types/profile.types";

export async function getUserProfile(userId: string): Promise<UserProfile> {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("users")
    .select(
      "id, email, full_name, address_line1, address_line2, city, region, postal_code, country_code, phone",
    )
    .eq("id", userId)
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "User profile not found");
  }

  return {
    id: data.id,
    email: data.email,
    fullName: data.full_name,
    addressLine1: data.address_line1,
    addressLine2: data.address_line2,
    city: data.city,
    region: data.region,
    postalCode: data.postal_code,
    countryCode: data.country_code,
    phone: data.phone,
  };
}

export async function updateUserProfile(
  userId: string,
  updates: Partial<
    Pick<
      UserProfile,
      | "fullName"
      | "addressLine1"
      | "addressLine2"
      | "city"
      | "region"
      | "postalCode"
      | "countryCode"
      | "phone"
    >
  >,
): Promise<void> {
  const payload: {
    full_name?: string | null;
    address_line1?: string | null;
    address_line2?: string | null;
    city?: string | null;
    region?: string | null;
    postal_code?: string | null;
    country_code?: string | null;
    phone?: string | null;
    updated_at: string;
  } = {
    updated_at: new Date().toISOString(),
  };

  if (Object.prototype.hasOwnProperty.call(updates, "fullName")) {
    payload.full_name = updates.fullName ?? null;
  }
  if (Object.prototype.hasOwnProperty.call(updates, "addressLine1")) {
    payload.address_line1 = updates.addressLine1 ?? null;
  }
  if (Object.prototype.hasOwnProperty.call(updates, "addressLine2")) {
    payload.address_line2 = updates.addressLine2 ?? null;
  }
  if (Object.prototype.hasOwnProperty.call(updates, "city")) {
    payload.city = updates.city ?? null;
  }
  if (Object.prototype.hasOwnProperty.call(updates, "region")) {
    payload.region = updates.region ?? null;
  }
  if (Object.prototype.hasOwnProperty.call(updates, "postalCode")) {
    payload.postal_code = updates.postalCode ?? null;
  }
  if (Object.prototype.hasOwnProperty.call(updates, "countryCode")) {
    payload.country_code = updates.countryCode ?? null;
  }
  if (Object.prototype.hasOwnProperty.call(updates, "phone")) {
    payload.phone = updates.phone ?? null;
  }

  const supabase = await createServerClient();
  const { error } = await supabase
    .from("users")
    .update(payload)
    .eq("id", userId);

  if (error) {
    throw new Error(error.message);
  }
}

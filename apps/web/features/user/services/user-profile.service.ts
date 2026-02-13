import { getUserProfile, updateUserProfile } from "../repositories/user-profile.repository";
import type { UserProfile } from "../types/profile.types";

export async function getProfile(userId: string): Promise<UserProfile> {
  return getUserProfile(userId);
}

export async function updateProfile(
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
  await updateUserProfile(userId, updates);
}

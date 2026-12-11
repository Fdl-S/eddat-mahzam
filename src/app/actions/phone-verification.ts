"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

const E164_PHONE_PATTERN = /^\+[1-9]\d{7,14}$/;

/** Starts phone verification for the currently signed-in Auth user.
 * Intentionally uses updateUser, never signInWithOtp, so it cannot create a new
 * phone-only Auth account alongside an existing email/password account.
 */
export async function requestPhoneVerification(phone: string) {
  if (!E164_PHONE_PATTERN.test(phone)) {
    throw new Error("Enter a valid phone number in international format.");
  }

  const supabase = await createSupabaseServerClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) throw new Error("Sign in before verifying a phone number.");

  const { error } = await supabase.auth.updateUser({ phone });
  if (error) throw new Error("Phone verification could not be started.");
}

/** Completes phone-change OTP verification on the signed-in user's Auth record. */
export async function confirmPhoneVerification(phone: string, token: string) {
  if (!E164_PHONE_PATTERN.test(phone) || !/^\d{4,8}$/.test(token)) {
    throw new Error("The verification details are invalid.");
  }

  const supabase = await createSupabaseServerClient();
  const { data: { user: currentUser }, error: userError } = await supabase.auth.getUser();
  if (userError || !currentUser) throw new Error("Sign in before verifying a phone number.");

  const { data, error } = await supabase.auth.verifyOtp({
    phone,
    token,
    type: "phone_change",
  });

  if (error || data.user?.id !== currentUser.id) {
    await supabase.auth.signOut();
    throw new Error("Phone verification could not be completed for this account.");
  }
}

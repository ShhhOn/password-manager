import { randomInt } from "crypto";
import bcrypt from "bcryptjs";
import { getServiceClient } from "./db";

export function generateOtpCode(): string {
  return String(randomInt(100000, 999999));
}

export async function hashOtpCode(code: string): Promise<string> {
  return bcrypt.hash(code, 10);
}

export async function verifyOtpCode(
  code: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(code, hash);
}

export async function createOtp(userId: string): Promise<string> {
  const code = generateOtpCode();
  const hashed = await hashOtpCode(code);

  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + 10);

  const supabase = getServiceClient();

  // Invalidate any existing unused OTPs for this user
  await supabase
    .from("otp_codes")
    .update({ used: true })
    .eq("user_id", userId)
    .eq("used", false);

  // Insert new OTP
  await supabase.from("otp_codes").insert({
    user_id: userId,
    code: hashed,
    expires_at: expiresAt.toISOString(),
  });

  return code;
}

export async function validateOtp(
  userId: string,
  code: string
): Promise<boolean> {
  const supabase = getServiceClient();

  const { data: otpRecord } = await supabase
    .from("otp_codes")
    .select("*")
    .eq("user_id", userId)
    .eq("used", false)
    .gte("expires_at", new Date().toISOString())
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  if (!otpRecord) return false;

  const valid = await verifyOtpCode(code, otpRecord.code);

  if (valid) {
    await supabase
      .from("otp_codes")
      .update({ used: true })
      .eq("id", otpRecord.id);
  }

  return valid;
}

export async function countRecentResends(userId: string): Promise<number> {
  const supabase = getServiceClient();
  const tenMinutesAgo = new Date();
  tenMinutesAgo.setMinutes(tenMinutesAgo.getMinutes() - 10);

  const { count } = await supabase
    .from("otp_codes")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("created_at", tenMinutesAgo.toISOString());

  return count ?? 0;
}

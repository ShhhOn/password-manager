import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { createOtp, countRecentResends } from "@/lib/otp";
import { sendOtpEmail } from "@/lib/email";
import { sendOtpSms } from "@/lib/sms";
import { getServiceClient } from "@/lib/db";

export async function POST() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Rate limit: max 3 OTPs per 10-minute window
  const recentCount = await countRecentResends(session.user.id);
  if (recentCount >= 3) {
    return NextResponse.json(
      { error: "Too many OTP requests. Please wait before trying again." },
      { status: 429 }
    );
  }

  // Get user's 2FA method
  const supabase = getServiceClient();
  const { data: user } = await supabase
    .from("users")
    .select("email, two_fa_method, phone_number")
    .eq("id", session.user.id)
    .single();

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const code = await createOtp(session.user.id);

  let sent = false;
  if (user.two_fa_method === "sms" && user.phone_number) {
    sent = await sendOtpSms(user.phone_number, code);
  } else {
    sent = await sendOtpEmail(user.email, code);
  }

  if (!sent) {
    return NextResponse.json(
      { error: "Failed to send verification code" },
      { status: 500 }
    );
  }

  return NextResponse.json({
    message: "Verification code sent",
    method: user.two_fa_method || "email",
  });
}

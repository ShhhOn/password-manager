import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { validateOtp } from "@/lib/otp";

const failedAttempts = new Map<string, { count: number; lockedUntil: number }>();

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;

  // Check lockout
  const attempts = failedAttempts.get(userId);
  if (attempts && attempts.lockedUntil > Date.now()) {
    const remainingMin = Math.ceil((attempts.lockedUntil - Date.now()) / 60000);
    return NextResponse.json(
      { error: `Too many failed attempts. Try again in ${remainingMin} minutes.` },
      { status: 429 }
    );
  }

  const body = await req.json();
  const code = body.code?.toString().trim();

  if (!code || code.length !== 6) {
    return NextResponse.json(
      { error: "Please enter a valid 6-digit code" },
      { status: 400 }
    );
  }

  const valid = await validateOtp(userId, code);

  if (!valid) {
    // Track failed attempts
    const current = failedAttempts.get(userId) || { count: 0, lockedUntil: 0 };
    current.count++;
    if (current.count >= 5) {
      current.lockedUntil = Date.now() + 15 * 60 * 1000; // 15 minute lockout
      current.count = 0;
    }
    failedAttempts.set(userId, current);

    return NextResponse.json(
      { error: "Invalid or expired code" },
      { status: 400 }
    );
  }

  // Clear failed attempts on success
  failedAttempts.delete(userId);

  return NextResponse.json({ message: "Verified", verified: true });
}

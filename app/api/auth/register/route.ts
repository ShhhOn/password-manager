import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getServiceClient } from "@/lib/db";
import { registerSchema } from "@/lib/validators";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { username, email, password } = parsed.data;
    const twoFaMethod = body.twoFaMethod === "sms" ? "sms" : "email";
    const phoneNumber = twoFaMethod === "sms" ? body.phoneNumber : null;

    if (twoFaMethod === "sms" && !phoneNumber) {
      return NextResponse.json(
        { error: "Phone number is required for SMS verification" },
        { status: 400 }
      );
    }

    const supabase = getServiceClient();

    // Check for existing user
    const { data: existing } = await supabase
      .from("users")
      .select("id")
      .or(`username.eq.${username},email.eq.${email}`)
      .single();

    if (existing) {
      return NextResponse.json(
        { error: "Username or email already taken" },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const { error } = await supabase.from("users").insert({
      username,
      email,
      password_hash: passwordHash,
      two_fa_method: twoFaMethod,
      phone_number: phoneNumber,
    });

    if (error) {
      return NextResponse.json(
        { error: "Failed to create account" },
        { status: 500 }
      );
    }

    return NextResponse.json({ message: "Account created" }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

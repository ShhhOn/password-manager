import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getServiceClient } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getServiceClient();
  const { data, error } = await supabase
    .from("users")
    .select("two_fa_method, phone_number, email")
    .eq("id", session.user.id)
    .single();

  if (error || !data) {
    console.error("Settings GET error:", error, "userId:", session.user.id);
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json(data);
}

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { twoFaMethod, phoneNumber } = body;

  if (!["email", "sms"].includes(twoFaMethod)) {
    return NextResponse.json({ error: "Invalid 2FA method" }, { status: 400 });
  }

  if (twoFaMethod === "sms" && !phoneNumber) {
    return NextResponse.json(
      { error: "Phone number is required for SMS" },
      { status: 400 }
    );
  }

  const supabase = getServiceClient();
  const { error } = await supabase
    .from("users")
    .update({
      two_fa_method: twoFaMethod,
      phone_number: twoFaMethod === "sms" ? phoneNumber : null,
    })
    .eq("id", session.user.id);

  if (error) {
    console.error("Settings PUT error:", error, "userId:", session.user.id);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }

  return NextResponse.json({ message: "Updated" });
}

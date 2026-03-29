import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { generatePassword } from "@/lib/password-generator";

export async function POST() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const password = generatePassword(20);
  return NextResponse.json({ password });
}

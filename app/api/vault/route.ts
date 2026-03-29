import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getServiceClient } from "@/lib/db";
import { encrypt } from "@/lib/crypto";
import { vaultEntrySchema } from "@/lib/validators";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getServiceClient();
  const { data, error } = await supabase
    .from("vault_entries")
    .select("id, service_name, service_username, created_at, updated_at, expires_at, status")
    .eq("user_id", session.user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: "Failed to fetch entries" }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = vaultEntrySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { serviceName, serviceUsername, password, expiryDays } = parsed.data;
    const { encrypted, iv } = encrypt(password);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiryDays);

    const supabase = getServiceClient();
    const { data, error } = await supabase
      .from("vault_entries")
      .insert({
        user_id: session.user.id,
        service_name: serviceName,
        service_username: serviceUsername,
        encrypted_password: encrypted,
        iv,
        expires_at: expiresAt.toISOString(),
      })
      .select("id")
      .single();

    if (error) {
      return NextResponse.json({ error: "Failed to create entry" }, { status: 500 });
    }

    return NextResponse.json(data, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

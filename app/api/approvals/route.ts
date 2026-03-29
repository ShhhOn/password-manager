import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getServiceClient } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getServiceClient();
  const { data, error } = await supabase
    .from("pending_rotations")
    .select(
      `
      id,
      vault_entry_id,
      generated_at,
      status,
      vault_entries (
        service_name,
        service_username
      )
    `
    )
    .eq("user_id", session.user.id)
    .eq("status", "pending")
    .order("generated_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: "Failed to fetch approvals" },
      { status: 500 }
    );
  }

  return NextResponse.json(data);
}

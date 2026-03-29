import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getServiceClient } from "@/lib/db";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ rotationId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { rotationId } = await params;
  const supabase = getServiceClient();

  // Fetch the pending rotation
  const { data: rotation, error } = await supabase
    .from("pending_rotations")
    .select("*")
    .eq("id", rotationId)
    .eq("user_id", session.user.id)
    .eq("status", "pending")
    .single();

  if (error || !rotation) {
    return NextResponse.json(
      { error: "Rotation not found" },
      { status: 404 }
    );
  }

  // Mark rotation as rejected
  await supabase
    .from("pending_rotations")
    .update({ status: "rejected" })
    .eq("id", rotationId);

  // Set vault entry back to active (keeps old password)
  await supabase
    .from("vault_entries")
    .update({ status: "active" })
    .eq("id", rotation.vault_entry_id);

  return NextResponse.json({ message: "Rotation rejected" });
}

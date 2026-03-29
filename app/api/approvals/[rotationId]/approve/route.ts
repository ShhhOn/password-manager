import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getServiceClient } from "@/lib/db";
import { decrypt, encrypt } from "@/lib/crypto";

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

  // Decrypt the new password and re-encrypt it for the vault entry
  const newPassword = decrypt(rotation.new_encrypted_pass, rotation.new_iv);
  const { encrypted, iv } = encrypt(newPassword);

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 30);

  // Update vault entry with new password
  const { error: updateError } = await supabase
    .from("vault_entries")
    .update({
      encrypted_password: encrypted,
      iv,
      status: "active",
      expires_at: expiresAt.toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", rotation.vault_entry_id);

  if (updateError) {
    return NextResponse.json(
      { error: "Failed to update vault entry" },
      { status: 500 }
    );
  }

  // Mark rotation as approved
  await supabase
    .from("pending_rotations")
    .update({
      status: "approved",
      approved_at: new Date().toISOString(),
    })
    .eq("id", rotationId);

  return NextResponse.json({
    message: "Rotation approved",
    vaultEntryId: rotation.vault_entry_id,
  });
}

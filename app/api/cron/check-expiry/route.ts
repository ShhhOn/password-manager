import { NextRequest, NextResponse } from "next/server";
import { getServiceClient } from "@/lib/db";
import { generatePassword } from "@/lib/password-generator";
import { encrypt } from "@/lib/crypto";

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getServiceClient();

  // Find all active entries that have expired
  const { data: expired, error } = await supabase
    .from("vault_entries")
    .select("id, user_id")
    .eq("status", "active")
    .lte("expires_at", new Date().toISOString());

  if (error) {
    return NextResponse.json({ error: "Query failed" }, { status: 500 });
  }

  if (!expired || expired.length === 0) {
    return NextResponse.json({ message: "No expired entries", processed: 0 });
  }

  let processed = 0;

  for (const entry of expired) {
    const newPassword = generatePassword(20);
    const { encrypted, iv } = encrypt(newPassword);

    // Create pending rotation
    const { error: insertError } = await supabase
      .from("pending_rotations")
      .insert({
        vault_entry_id: entry.id,
        user_id: entry.user_id,
        new_encrypted_pass: encrypted,
        new_iv: iv,
      });

    if (insertError) continue;

    // Mark entry as pending approval
    await supabase
      .from("vault_entries")
      .update({ status: "pending_approval" })
      .eq("id", entry.id);

    processed++;
  }

  return NextResponse.json({ message: "Expiry check complete", processed });
}

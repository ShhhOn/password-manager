"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { VaultEntryCard } from "@/components/vault/VaultEntryCard";
import { Alert } from "@/components/ui/alert";

interface VaultEntry {
  id: string;
  service_name: string;
  service_username: string;
  expires_at: string;
  status: string;
}

export default function DashboardPage() {
  const [entries, setEntries] = useState<VaultEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/vault")
      .then((res) => res.json())
      .then((data) => {
        setEntries(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const pendingCount = entries.filter(
    (e) => e.status === "pending_approval"
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Your Vault</h1>
        <Link href="/vault/new">
          <Button>Add Entry</Button>
        </Link>
      </div>

      {pendingCount > 0 && (
        <Alert className="border-destructive">
          <p>
            You have{" "}
            <Link
              href="/approvals"
              className="font-semibold underline text-destructive"
            >
              {pendingCount} pending rotation{pendingCount > 1 ? "s" : ""}
            </Link>{" "}
            that need your approval.
          </p>
        </Alert>
      )}

      {loading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : entries.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">
            No entries yet. Add your first password.
          </p>
          <Link href="/vault/new">
            <Button>Add Entry</Button>
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4 max-w-2xl">
          {entries.map((entry) => (
            <VaultEntryCard key={entry.id} entry={entry} />
          ))}
        </div>
      )}
    </div>
  );
}

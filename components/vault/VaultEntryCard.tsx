"use client";

import Link from "next/link";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ExpiryBadge } from "./ExpiryBadge";

interface VaultEntry {
  id: string;
  service_name: string;
  service_username: string;
  expires_at: string;
  status: string;
}

export function VaultEntryCard({ entry }: { entry: VaultEntry }) {
  return (
    <Link href={`/vault/${entry.id}`}>
      <Card className="hover:bg-accent/50 transition-colors cursor-pointer">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">{entry.service_name}</CardTitle>
            <ExpiryBadge expiresAt={entry.expires_at} status={entry.status} />
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {entry.service_username}
          </p>
          {entry.status === "pending_approval" && (
            <p className="text-sm text-destructive mt-1">
              Rotation pending approval
            </p>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}

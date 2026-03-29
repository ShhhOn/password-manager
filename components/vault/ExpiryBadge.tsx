"use client";

import { Badge } from "@/components/ui/badge";

interface ExpiryBadgeProps {
  expiresAt: string;
  status: string;
}

export function ExpiryBadge({ expiresAt, status }: ExpiryBadgeProps) {
  if (status === "pending_approval") {
    return <Badge variant="destructive">Pending Rotation</Badge>;
  }

  const now = new Date();
  const expiry = new Date(expiresAt);
  const daysRemaining = Math.ceil(
    (expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (daysRemaining <= 0) {
    return <Badge variant="destructive">Expired</Badge>;
  }

  if (daysRemaining <= 30) {
    return (
      <Badge className="bg-yellow-500 hover:bg-yellow-600 text-white">
        {daysRemaining}d remaining
      </Badge>
    );
  }

  return (
    <Badge className="bg-green-500 hover:bg-green-600 text-white">
      {daysRemaining}d remaining
    </Badge>
  );
}

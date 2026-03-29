"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface Rotation {
  id: string;
  vault_entry_id: string;
  generated_at: string;
  vault_entries: {
    service_name: string;
    service_username: string;
  };
}

interface RotationApprovalCardProps {
  rotation: Rotation;
  onAction: () => void;
}

export function RotationApprovalCard({
  rotation,
  onAction,
}: RotationApprovalCardProps) {
  const [loading, setLoading] = useState<"approve" | "reject" | null>(null);

  async function handleApprove() {
    setLoading("approve");
    const res = await fetch(`/api/approvals/${rotation.id}/approve`, {
      method: "POST",
    });
    if (res.ok) {
      onAction();
    }
    setLoading(null);
  }

  async function handleReject() {
    setLoading("reject");
    const res = await fetch(`/api/approvals/${rotation.id}/reject`, {
      method: "POST",
    });
    if (res.ok) {
      onAction();
    }
    setLoading(null);
  }

  const generatedDate = new Date(rotation.generated_at).toLocaleDateString();

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">
          {rotation.vault_entries.service_name}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="text-sm text-muted-foreground">
          <p>Username: {rotation.vault_entries.service_username}</p>
          <p>Generated: {generatedDate}</p>
        </div>
        <p className="text-xs text-muted-foreground">
          New password will be revealed after approval.
        </p>
        <div className="flex gap-2">
          <Button
            size="sm"
            onClick={handleApprove}
            disabled={loading !== null}
          >
            {loading === "approve" ? "Approving..." : "Approve"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleReject}
            disabled={loading !== null}
          >
            {loading === "reject" ? "Rejecting..." : "Reject"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

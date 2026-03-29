"use client";

import { useEffect, useState, useCallback } from "react";
import { RotationApprovalCard } from "@/components/approvals/RotationApprovalCard";

interface Rotation {
  id: string;
  vault_entry_id: string;
  generated_at: string;
  status: string;
  vault_entries: {
    service_name: string;
    service_username: string;
  };
}

export default function ApprovalsPage() {
  const [rotations, setRotations] = useState<Rotation[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRotations = useCallback(async () => {
    try {
      const res = await fetch("/api/approvals");
      const data = await res.json();
      setRotations(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRotations();
  }, [fetchRotations]);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Pending Approvals</h1>

      {loading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : rotations.length === 0 ? (
        <p className="text-muted-foreground">
          No pending password rotations. All good!
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rotations.map((rotation) => (
            <RotationApprovalCard
              key={rotation.id}
              rotation={rotation}
              onAction={fetchRotations}
            />
          ))}
        </div>
      )}
    </div>
  );
}

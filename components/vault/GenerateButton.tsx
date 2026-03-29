"use client";

import { Button } from "@/components/ui/button";
import { useState } from "react";

interface GenerateButtonProps {
  onGenerate: (password: string) => void;
}

export function GenerateButton({ onGenerate }: GenerateButtonProps) {
  const [loading, setLoading] = useState(false);

  async function handleGenerate() {
    setLoading(true);
    try {
      const res = await fetch("/api/generate-password", { method: "POST" });
      const data = await res.json();
      if (data.password) {
        onGenerate(data.password);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      onClick={handleGenerate}
      disabled={loading}
    >
      {loading ? "Generating..." : "Generate"}
    </Button>
  );
}

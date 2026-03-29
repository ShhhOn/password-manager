"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";

interface PasswordFieldProps {
  entryId: string;
}

export function PasswordField({ entryId }: PasswordFieldProps) {
  const [password, setPassword] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const hide = useCallback(() => setPassword(null), []);

  useEffect(() => {
    if (password) {
      const timer = setTimeout(hide, 15000);
      return () => clearTimeout(timer);
    }
  }, [password, hide]);

  async function fetchPassword() {
    setLoading(true);
    try {
      const res = await fetch(`/api/vault/${entryId}`, { method: "PATCH" });
      const data = await res.json();
      if (data.password) {
        setPassword(data.password);
      }
    } finally {
      setLoading(false);
    }
  }

  async function copyPassword() {
    setLoading(true);
    try {
      const res = await fetch(`/api/vault/${entryId}`, { method: "PATCH" });
      const data = await res.json();
      if (data.password) {
        await navigator.clipboard.writeText(data.password);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <code className="bg-muted px-2 py-1 rounded text-sm font-mono min-w-[160px]">
        {password ?? "••••••••••••"}
      </code>
      <Button
        variant="outline"
        size="sm"
        onClick={password ? hide : fetchPassword}
        disabled={loading}
      >
        {password ? "Hide" : "Reveal"}
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={copyPassword}
        disabled={loading}
      >
        {copied ? "Copied!" : "Copy"}
      </Button>
    </div>
  );
}

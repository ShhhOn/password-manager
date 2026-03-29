"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ExpiryBadge } from "@/components/vault/ExpiryBadge";
import { PasswordField } from "@/components/vault/PasswordField";

interface VaultEntry {
  id: string;
  service_name: string;
  service_username: string;
  created_at: string;
  updated_at: string;
  expires_at: string;
  status: string;
}

export default function VaultEntryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [entry, setEntry] = useState<VaultEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/vault/${id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setError(data.error);
        } else {
          setEntry(data);
        }
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to load entry");
        setLoading(false);
      });
  }, [id]);

  async function handleUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const res = await fetch(`/api/vault/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        serviceName: formData.get("serviceName"),
        serviceUsername: formData.get("serviceUsername"),
        expiryDays: Number(formData.get("expiryDays")) || undefined,
      }),
    });

    if (res.ok) {
      setEditing(false);
      const updated = await fetch(`/api/vault/${id}`).then((r) => r.json());
      setEntry(updated);
    }
  }

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this entry?")) return;
    setDeleting(true);
    await fetch(`/api/vault/${id}`, { method: "DELETE" });
    router.push("/dashboard");
    router.refresh();
  }

  if (loading) return <p className="text-muted-foreground">Loading...</p>;
  if (error) return <p className="text-destructive">{error}</p>;
  if (!entry) return null;

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl">{entry.service_name}</CardTitle>
            <ExpiryBadge expiresAt={entry.expires_at} status={entry.status} />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm text-muted-foreground">Service Username</p>
            <p className="font-medium">{entry.service_username}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Password</p>
            <PasswordField entryId={entry.id} />
          </div>
          {entry.status === "active" && (
            <p className="text-xs text-muted-foreground">
              Password auto-hides after 15 seconds
            </p>
          )}
          <Separator />
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setEditing(!editing)}
            >
              {editing ? "Cancel" : "Edit"}
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {editing && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Edit Entry</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="serviceName">Service Name</Label>
                <Input
                  id="serviceName"
                  name="serviceName"
                  defaultValue={entry.service_name}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="serviceUsername">Service Username</Label>
                <Input
                  id="serviceUsername"
                  name="serviceUsername"
                  defaultValue={entry.service_username}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="expiryDays">Reset Expiry (days from now)</Label>
                <Input
                  id="expiryDays"
                  name="expiryDays"
                  type="number"
                  placeholder="Leave blank to keep current"
                  min={1}
                  max={365}
                />
              </div>
              <Button type="submit">Save Changes</Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

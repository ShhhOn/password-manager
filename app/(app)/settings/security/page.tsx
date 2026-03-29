"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function SecuritySettingsPage() {
  const [method, setMethod] = useState("email");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/settings/security")
      .then((res) => res.json())
      .then((data) => {
        setMethod(data.two_fa_method || "email");
        setPhoneNumber(data.phone_number || "");
        setEmail(data.email || "");
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function handleSave() {
    setError("");
    setMessage("");
    setSaving(true);

    try {
      const res = await fetch("/api/settings/security", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          twoFaMethod: method,
          phoneNumber: method === "sms" ? phoneNumber : null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save");
      } else {
        setMessage("Settings saved successfully");
      }
    } catch {
      setError("Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-muted-foreground">Loading...</p>;

  return (
    <div className="max-w-lg mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Security Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>Two-Factor Authentication Method</Label>
            <div className="flex gap-2">
              <Button
                type="button"
                variant={method === "email" ? "default" : "outline"}
                size="sm"
                onClick={() => setMethod("email")}
              >
                Email
              </Button>
              <Button
                type="button"
                variant={method === "sms" ? "default" : "outline"}
                size="sm"
                onClick={() => setMethod("sms")}
              >
                SMS
              </Button>
            </div>
          </div>

          {method === "email" && (
            <p className="text-sm text-muted-foreground">
              Verification codes will be sent to <strong>{email}</strong>
            </p>
          )}

          {method === "sms" && (
            <div className="space-y-2">
              <Label htmlFor="phoneNumber">Phone Number</Label>
              <Input
                id="phoneNumber"
                type="tel"
                placeholder="+1234567890"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                E.164 format required (e.g. +1234567890)
              </p>
            </div>
          )}

          {error && (
            <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md">
              {error}
            </div>
          )}
          {message && (
            <div className="bg-green-500/10 text-green-700 text-sm p-3 rounded-md">
              {message}
            </div>
          )}

          <Button onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

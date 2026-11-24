import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useUser } from "@/hooks/use-user";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageShell } from "@/components/site/page-shell";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Set a new password — Dak Restaurant" },
      { name: "description", content: "Choose a new password for your Dak Restaurant account." },
      { property: "og:title", content: "Set a new password — Dak Restaurant" },
      { property: "og:description", content: "Choose a new password for your account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const { recovery } = useUser();
  const [recoveryLink, setRecoveryLink] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setRecoveryLink(new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery");
  }, []);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!recovery && !recoveryLink) return;
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) return void toast.error(error.message);
    toast.success("Password updated");
    navigate({ to: "/account" });
  };
  if (!recovery && !recoveryLink) return (
    <PageShell><h1 className="font-display text-3xl">Open your password reset link</h1>
      <p className="mt-3 text-muted-foreground">Use the link in your email to choose a new password.</p>
      <Button asChild variant="glass" className="mt-4"><Link to="/auth">Back to sign in</Link></Button>
    </PageShell>
  );
  return (
    <PageShell>
      <form onSubmit={submit} className="mx-auto max-w-sm space-y-4">
        <h1 className="font-display text-3xl">Set a new password</h1>
        <div className="space-y-2">
          <Label htmlFor="pw">New password</Label>
          <Input id="pw" type="password" minLength={6} required value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <Button type="submit" disabled={busy} variant="hero" size="xl" className="w-full">Save password</Button>
      </form>
    </PageShell>
  );
}

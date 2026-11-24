import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PageShell } from "@/components/site/page-shell";
import { formatSSP } from "@/lib/cart";
import { isStaff } from "@/hooks/use-user";
import type { Tables } from "@/integrations/supabase/types";

export const Route = createFileRoute("/_authenticated/account")({
  head: () => ({
    meta: [
      { title: "My account — Dak Restaurant" },
      { name: "description", content: "Your saved details and past orders at Dak Restaurant." },
      { property: "og:title", content: "My account — Dak Restaurant" },
      { property: "og:description", content: "Your saved details and past orders." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Account,
});

type Item = { name: string; qty: number };

function Account() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState("");
  const [owner, setOwner] = useState(false);
  const [form, setForm] = useState({ full_name: "", phone: "", address: "" });
  const [loaded, setLoaded] = useState(false);
  const [orders, setOrders] = useState<Tables<"orders">[]>([]);

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      setEmail(u.user.email ?? "");
      setUserId(u.user.id);
      setOwner(await isStaff(u.user.id));
      const { data: p } = await supabase.from("profiles").select("*").eq("id", u.user.id).maybeSingle();
      if (p) setForm({ full_name: p.full_name, phone: p.phone, address: p.address });
      const { data: o } = await supabase
        .from("orders").select("*").eq("user_id", u.user.id).order("created_at", { ascending: false });
      setOrders(o ?? []);
      setLoaded(true);
    })();
  }, []);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    const { error } = await supabase.from("profiles").upsert({ id: userId, ...form, updated_at: new Date().toISOString() });
    if (error) toast.error(error.message);
    else toast.success("Details saved");
  };

  const signOut = async () => {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };

  return (
    <PageShell>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">My account</h1>
          <p className="text-sm text-muted-foreground">{email}</p>
        </div>
        <div className="flex gap-2">
          {owner && (
            <Button asChild variant="hero"><Link to="/admin">Staff area</Link></Button>
          )}
          <Button variant="glass" onClick={signOut}>Sign out</Button>
        </div>
      </div>

      <form onSubmit={save} className="mt-8 space-y-4 border-b border-border pb-8">
        <fieldset disabled={!loaded} className="space-y-4">
        <h2 className="font-display text-xl">Delivery details</h2>
        <div className="space-y-2">
          <Label htmlFor="n">Name</Label>
          <Input id="n" maxLength={100} value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="p">Phone number</Label>
          <Input id="p" type="tel" maxLength={40} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="a">Delivery address</Label>
          <Textarea id="a" maxLength={500} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        </div>
        <Button type="submit" variant="hero">{loaded ? "Save details" : "Loading details…"}</Button>
        </fieldset>
      </form>

      <section className="mt-8">
        <h2 className="font-display text-xl">Past orders</h2>
        {orders.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No orders yet. <Link to="/" className="text-primary">Browse the menu</Link></p>
        ) : (
          <ul className="mt-3 divide-y divide-border rounded-xl border border-border">
            {orders.map((o) => (
              <li key={o.id} className="flex justify-between gap-4 p-4 text-sm">
                <div>
                  <p className="font-medium">{(o.items as Item[]).map((i) => `${i.qty} × ${i.name}`).join(", ")}</p>
                  <p className="text-muted-foreground">{new Date(o.created_at).toLocaleString()} · {o.method} · {o.status}</p>
                </div>
                <span className="font-semibold text-accent">{formatSSP(o.total)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </PageShell>
  );
}

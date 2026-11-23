import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageShell } from "@/components/site/page-shell";
import { formatSSP } from "@/lib/cart";
import { CATEGORIES } from "@/lib/menu";
import { MENU_IMAGES } from "@/lib/menu-images";
import { isAdmin, isStaff } from "@/hooks/use-user";
import type { Tables } from "@/integrations/supabase/types";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Staff area — Dak Restaurant" },
      { name: "description", content: "Staff tools for Dak Restaurant: incoming orders and menu." },
      { property: "og:title", content: "Staff area — Dak Restaurant" },
      { property: "og:description", content: "Incoming orders and menu management." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: StaffArea,
});

type Item = { name: string; qty: number };
const STATUSES = ["new", "preparing", "on the way", "done"];

function StaffArea() {
  const [access, setAccess] = useState<{ staff: boolean; owner: boolean } | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) return setAccess({ staff: false, owner: false });
      const [staff, owner] = await Promise.all([isStaff(data.user.id), isAdmin(data.user.id)]);
      setAccess({ staff, owner });
    })();
  }, []);

  if (!access) return <PageShell><p className="text-muted-foreground">Loading…</p></PageShell>;
  if (!access.staff)
    return (
      <PageShell>
        <h1 className="font-display text-3xl">Staff area</h1>
        <p className="mt-2 text-muted-foreground">This page is only for restaurant staff. Ask the owner to add your email.</p>
        <Button asChild variant="glass" className="mt-4"><Link to="/account">Back to my account</Link></Button>
      </PageShell>
    );

  return (
    <PageShell>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl">Staff area</h1>
        <Button asChild variant="glass"><Link to="/account">My account</Link></Button>
      </div>
      <Tabs defaultValue="orders" className="mt-6">
        <TabsList>
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="menu">Menu</TabsTrigger>
          {access.owner && <TabsTrigger value="staff">Staff</TabsTrigger>}
        </TabsList>
        <TabsContent value="orders"><Orders /></TabsContent>
        <TabsContent value="menu"><MenuEditor /></TabsContent>
        {access.owner && <TabsContent value="staff"><StaffManager /></TabsContent>}
      </Tabs>
    </PageShell>
  );
}

function Orders() {
  const [orders, setOrders] = useState<Tables<"orders">[]>([]);
  const load = async () => {
    const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(200);
    setOrders(data ?? []);
  };
  useEffect(() => { void load(); }, []);
  const setStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) toast.error(error.message);
    await load();
  };
  if (orders.length === 0) return <p className="mt-6 text-muted-foreground">No orders yet. Orders from signed-in customers show up here.</p>;
  return (
    <ul className="mt-4 space-y-3">
      {orders.map((o) => (
        <li key={o.id} className="rounded-xl border border-border p-4 text-sm">
          <div className="flex flex-wrap justify-between gap-2">
            <p className="font-medium">{o.customer_name} · {o.phone}</p>
            <span className="font-semibold text-accent">{formatSSP(o.total)}</span>
          </div>
          <p className="mt-1">{(o.items as Item[]).map((i) => `${i.qty} × ${i.name}`).join(", ")}</p>
          <p className="mt-1 text-muted-foreground">
            {new Date(o.created_at).toLocaleString()} · {o.method === "delivery" ? `Deliver to ${o.address ?? ""}` : "Pickup"} · {o.payment === "cash" ? "Cash" : "Mobile money"}
            {o.notes ? ` · ${o.notes}` : ""}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {STATUSES.map((s) => (
              <Button key={s} size="sm" variant={o.status === s ? "hero" : "glass"} onClick={() => setStatus(o.id, s)}>{s}</Button>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}

type Row = Tables<"menu_items">;
const EMPTY = { id: "", name: "", description: "", price: 0, category: "Mains", image_key: "", tag: "", available: true };

function MenuEditor() {
  const qc = useQueryClient();
  const [rows, setRows] = useState<Row[]>([]);
  const [editing, setEditing] = useState<typeof EMPTY | null>(null);
  const [isNew, setIsNew] = useState(false);

  const load = async () => {
    const { data } = await supabase.from("menu_items").select("*").order("sort_order");
    setRows(data ?? []);
  };
  useEffect(() => { void load(); }, []);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const name = editing.name.trim().slice(0, 100);
    const price = Math.round(Number(editing.price));
    if (!name || !(price >= 0)) return void toast.error("Enter a name and a valid price");
    const id = isNew ? name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + Date.now().toString(36) : editing.id;
    const payload = {
      id,
      name,
      description: editing.description.trim().slice(0, 300),
      price,
      category: editing.category,
      image_key: editing.image_key || null,
      tag: editing.tag.trim().slice(0, 40) || null,
      available: editing.available,
      ...(isNew ? { sort_order: rows.length + 1 } : {}),
    };
    const { error } = isNew
      ? await supabase.from("menu_items").insert(payload)
      : await supabase.from("menu_items").update(payload).eq("id", id);
    if (error) return void toast.error(error.message);
    toast.success("Menu saved");
    setEditing(null);
    await load();
    await qc.invalidateQueries({ queryKey: ["menu"] });
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this dish?")) return;
    const { error } = await supabase.from("menu_items").delete().eq("id", id);
    if (error) return void toast.error(error.message);
    await load();
    await qc.invalidateQueries({ queryKey: ["menu"] });
  };

  if (editing)
    return (
      <form onSubmit={save} className="mt-4 space-y-4 rounded-xl border border-border p-6">
        <h2 className="font-display text-xl">{isNew ? "New dish" : "Edit dish"}</h2>
        <div className="space-y-2"><Label htmlFor="dn">Name</Label><Input id="dn" required maxLength={100} value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></div>
        <div className="space-y-2"><Label htmlFor="dd">Description</Label><Textarea id="dd" maxLength={300} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2"><Label htmlFor="dp">Price (SSP)</Label><Input id="dp" type="number" min={0} step={500} required value={editing.price} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} /></div>
          <div className="space-y-2">
            <Label htmlFor="dc">Category</Label>
            <select id="dc" className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="di">Photo</Label>
            <select id="di" className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm" value={editing.image_key} onChange={(e) => setEditing({ ...editing, image_key: e.target.value })}>
              <option value="">No photo</option>
              {Object.keys(MENU_IMAGES).map((k) => <option key={k} value={k}>{k}</option>)}
            </select>
          </div>
          <div className="space-y-2"><Label htmlFor="dt">Label (optional)</Label><Input id="dt" maxLength={40} placeholder="House favourite" value={editing.tag} onChange={(e) => setEditing({ ...editing, tag: e.target.value })} /></div>
        </div>
        <label className="flex items-center gap-3 text-sm"><Switch checked={editing.available} onCheckedChange={(v) => setEditing({ ...editing, available: v })} /> Show on the menu</label>
        <div className="flex gap-2">
          <Button type="button" variant="glass" onClick={() => setEditing(null)}>Cancel</Button>
          <Button type="submit" variant="hero">Save dish</Button>
        </div>
      </form>
    );

  return (
    <div className="mt-4">
      <Button variant="hero" onClick={() => { setIsNew(true); setEditing({ ...EMPTY }); }}>Add dish</Button>
      <ul className="mt-4 divide-y divide-border rounded-xl border border-border">
        {rows.map((r) => (
          <li key={r.id} className="flex items-center gap-3 p-4 text-sm">
            <div className="flex-1">
              <p className="font-medium">{r.name} {!r.available && <span className="text-muted-foreground">(hidden)</span>}</p>
              <p className="text-muted-foreground">{r.category} · {formatSSP(r.price)}</p>
            </div>
            <Button size="sm" variant="glass" onClick={() => { setIsNew(false); setEditing({ id: r.id, name: r.name, description: r.description, price: r.price, category: r.category, image_key: r.image_key ?? "", tag: r.tag ?? "", available: r.available }); }}>Edit</Button>
            <Button size="sm" variant="ghost" onClick={() => remove(r.id)}>Delete</Button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function StaffManager() {
  const [email, setEmail] = useState("");
  const [staff, setStaff] = useState<string[]>([]);
  const load = async () => {
    const { data } = await supabase.rpc("list_staff");
    setStaff((data ?? []).map((r: { email: string }) => r.email));
  };
  useEffect(() => { void load(); }, []);
  const change = async (target: string, make: boolean) => {
    const { data, error } = await supabase.rpc("set_staff", { _email: target, _make_staff: make });
    if (error) return void toast.error(error.message);
    if (data === "not_found") return void toast.error("No account with that email yet. Ask them to create an account first.");
    toast.success(make ? "Staff member added" : "Staff access removed");
    setEmail("");
    await load();
  };
  return (
    <div className="mt-4 space-y-4">
      <form onSubmit={(e) => { e.preventDefault(); if (email.trim()) void change(email, true); }} className="flex gap-2">
        <Input type="email" required maxLength={255} placeholder="employee@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Button type="submit" variant="hero">Add staff</Button>
      </form>
      <p className="text-xs text-muted-foreground">Employees first create an account on the sign-in page, then you add their email here.</p>
      {staff.length === 0 ? (
        <p className="text-sm text-muted-foreground">No staff yet.</p>
      ) : (
        <ul className="divide-y divide-border rounded-xl border border-border">
          {staff.map((s) => (
            <li key={s} className="flex items-center justify-between p-4 text-sm">
              {s}
              <Button size="sm" variant="ghost" onClick={() => change(s, false)}>Remove</Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

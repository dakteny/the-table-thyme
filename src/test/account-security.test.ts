import { beforeAll, describe, expect, it } from "vitest";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

// Opt-in live-policy regression checks, using only a temporary customer's session.
const url = process.env["ACCOUNT_TEST_URL"];
const key = process.env["ACCOUNT_TEST_KEY"];
const token = process.env["ACCOUNT_TEST_TOKEN"];
const userId = process.env["ACCOUNT_TEST_USER_ID"];
const enabled = Boolean(url && key && token && userId);
const client = createClient<Database>(url || "http://localhost", key || "unused", {
  auth: { persistSession: false, autoRefreshToken: false },
  global: { headers: { Authorization: `Bearer ${token || "unused"}` } },
});

describe.skipIf(!enabled)("Customer database permissions", () => {
  beforeAll(async () => {
    const { data, error } = await client.auth.getUser(token);
    expect(error).toBeNull();
    expect(data.user?.id).toBe(userId);
  });
  it("customers can read their own saved details", async () => {
    const { data, error } = await client.from("profiles").select("id").eq("id", userId || "");
    expect(error).toBeNull();
    expect(data?.map((r) => r.id)).toEqual([userId]);
  });
  it("customers cannot read another customer's profile", async () => {
    const { data, error } = await client.from("profiles").select("id").neq("id", userId || "");
    expect(error).toBeNull();
    expect(data).toEqual([]);
  });
  it("customers cannot read another customer's orders", async () => {
    const { data, error } = await client.from("orders").select("id").neq("user_id", userId || "");
    expect(error).toBeNull();
    expect(data).toEqual([]);
  });
  it("a customer cannot promote themselves to staff", async () => {
    const { error } = await client.rpc("set_staff", { _email: "agent-test@example.com", _make_staff: true });
    expect(Boolean(error)).toBe(true);
  });
  it("a customer cannot acquire an admin role by writing the roles table", async () => {
    const { error } = await client.from("user_roles").insert({ user_id: userId || "", role: "admin" });
    expect(Boolean(error)).toBe(true);
  });
  it("a customer cannot edit menu prices", async () => {
    const { data, error } = await client.from("menu_items").update({ price: 1 }).eq("id", "jollof").select("id");
    expect(error).toBeNull();
    expect(data).toEqual([]);
  });
});

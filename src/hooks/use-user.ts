import { createContext, createElement, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

const AuthContext = createContext<{ user: User | null; ready: boolean; recovery: boolean }>({ user: null, ready: false, recovery: false });

/** One subscriber owns identity transitions and clears private data on sign-out. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const qc = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [recovery, setRecovery] = useState(false);
  useEffect(() => {
    let active = true;
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY") setRecovery(true);
      if (!["INITIAL_SESSION", "SIGNED_IN", "SIGNED_OUT", "USER_UPDATED", "PASSWORD_RECOVERY"].includes(event)) return;
      setUser(session?.user ?? null);
      setReady(true);
      if (event === "SIGNED_OUT") {
        setRecovery(false);
        void qc.cancelQueries().then(() => qc.clear());
      }
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        void router.invalidate();
        if (event !== "SIGNED_OUT") void qc.invalidateQueries();
      }
    });
    void supabase.auth.getUser().then(({ data: result }) => {
      if (active) { setUser(result.user); setReady(true); }
    });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, [router, qc]);
  return createElement(AuthContext.Provider, { value: { user, ready, recovery } }, children);
}

export function useUser() { return useContext(AuthContext); }

export async function isAdmin(userId: string) {
  const { data } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  return data === true;
}
export async function isStaff(userId: string) {
  const { data } = await supabase.rpc("is_staff", { _user_id: userId });
  return data === true;
}

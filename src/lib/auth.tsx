import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export type AccountStatus = "pending" | "approved" | "rejected";
export type Profile = {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  class_track: string | null;
  age: number | null;
  onboarded: boolean;
  status: AccountStatus;
};
export type VoteAccess = "anonymous" | "pending" | "rejected" | "approved";

/** Règle : seul un compte connecté ET validé par le BDE peut voter. */
export function voteAccess(signedIn: boolean, status: AccountStatus | null | undefined): VoteAccess {
  if (!signedIn) return "anonymous";
  if (status === "approved") return "approved";
  if (status === "rejected") return "rejected";
  return "pending";
}

type AuthState = {
  loading: boolean;
  session: Session | null;
  profile: Profile | null;
  isAdmin: boolean;
  access: VoteAccess;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthState>({
  loading: true,
  session: null,
  profile: null,
  isAdmin: false,
  access: "anonymous",
  refresh: async () => {},
});

async function loadAccount(userId: string) {
  const db = supabase as any;
  const [{ data: profile, error: profileError }, { data: admin, error: roleError }] = await Promise.all([
    db.from("profiles").select("id,email,first_name,last_name,class_track,age,onboarded,status").eq("id", userId).maybeSingle(),
    db.rpc("has_role", { _user_id: userId, _role: "admin" }),
  ]);
  if (profileError) throw profileError;
  if (roleError) throw roleError;
  return { profile: (profile as Profile | null) ?? null, isAdmin: admin === true };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  async function sync(s: Session | null) {
    setSession(s);
    if (!s) {
      setProfile(null);
      setIsAdmin(false);
    } else {
      try {
        const acc = await loadAccount(s.user.id);
        setProfile(acc.profile);
        setIsAdmin(acc.isAdmin);
      } catch (error) {
        console.error("Account profile could not be loaded", error);
        setProfile(null);
        setIsAdmin(false);
      }
    }
    setLoading(false);
  }

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => sync(data.session));
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      setTimeout(() => void sync(s), 0);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const value: AuthState = {
    loading,
    session,
    profile,
    isAdmin,
    access: voteAccess(!!session, profile?.status),
    refresh: () => sync(session),
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

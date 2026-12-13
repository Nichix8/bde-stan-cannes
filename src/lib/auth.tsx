import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { isBdeAdminMember } from "@/lib/bde-team";
import { reverifyStudentWithSheet } from "@/lib/roster-sheet.functions";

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
  adhesion_status?: boolean;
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
  isAdherent: boolean;
  isBdeMember: boolean;
  access: VoteAccess;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthState>({
  loading: true,
  session: null,
  profile: null,
  isAdmin: false,
  isAdherent: false,
  isBdeMember: false,
  access: "anonymous",
  refresh: async () => {},
});

async function loadAccount(userId: string, accessToken?: string) {
  const db = supabase as any;
  const [{ data: rawProfile, error: profileError }, { data: admin, error: roleError }] = await Promise.all([
    db.from("profiles").select("*").eq("id", userId).maybeSingle(),
    db.rpc("has_role", { _user_id: userId, _role: "admin" }),
  ]);
  if (profileError) throw profileError;
  if (roleError) throw roleError;

  let profile = (rawProfile as Profile | null) ?? null;
  let isAdmin = admin === true;

  if (profile) {
    const isBureau = isBdeAdminMember(profile.first_name, profile.last_name);
    if (isBureau) {
      isAdmin = true;
    }

    // Always let the server-side Sheet roster (private.student_roster) decide approval & adhesion.
    // Never grant adherent status from a stale client-side list.
    if (profile.status === "pending" && profile.first_name && profile.last_name) {
      try {
        const { data: claim } = await db.rpc("claim_student_roster_status", {
          _first_name: profile.first_name,
          _last_name: profile.last_name,
          _class_track: profile.class_track ?? null,
        });
        if (claim?.matched) {
          const { data: fresh } = await db.from("profiles").select("*").eq("id", userId).maybeSingle();
          if (fresh) profile = fresh as Profile;
        } else if (accessToken) {
          const rev = await reverifyStudentWithSheet({
            data: {
              accessToken,
              firstName: profile.first_name,
              lastName: profile.last_name,
              classTrack: profile.class_track ?? undefined,
            },
          });
          if (rev.matched || rev.approved) {
            const { data: fresh } = await db.from("profiles").select("*").eq("id", userId).maybeSingle();
            if (fresh) profile = fresh as Profile;
          }
        }
      } catch {
        // RPC is optional if offline
      }
    }

    profile = {
      ...profile,
      adhesion_status: Boolean(profile.adhesion_status || isBureau),
    };
  }

  return { profile, isAdmin };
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
        const acc = await loadAccount(s.user.id, s.access_token);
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
    isAdherent: Boolean(profile?.adhesion_status) || isBdeAdminMember(profile?.first_name, profile?.last_name),
    isBdeMember: isBdeAdminMember(profile?.first_name, profile?.last_name),
    access: voteAccess(!!session, profile?.status),
    refresh: () => sync(session),
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

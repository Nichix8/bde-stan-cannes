import { createClient } from "@supabase/supabase-js";
import type { AuthResponse, SupabaseClient, User } from "@supabase/supabase-js";
import type { Database } from "./database.types";

// Projet externe du BDE. Les valeurs injectées par la connexion Lovable sont
// prioritaires ; les valeurs de repli sont uniquement les identifiants publics
// du même projet afin que les aperçus locaux utilisent exactement la même base.
const url =
  (import.meta.env["VITE_SUPABASE_URL"] as string | undefined) ??
  "https://pxabjrkyzmtcwbbbvmvo.supabase.co";
const anonKey =
  (import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] as string | undefined) ??
  (import.meta.env["VITE_SUPABASE_ANON_KEY"] as string | undefined) ??
  "sb_publishable_1QWe1HbCD4M3fiWnpEqQLw_t8B5nERq";

export const supabase: SupabaseClient<Database> = createClient<Database>(url, anonKey);

export function getSupabase(): SupabaseClient<Database> {
  return supabase;
}

export async function signInWithEmail(email: string, password: string): Promise<AuthResponse> {
  return getSupabase().auth.signInWithPassword({ email, password });
}

export async function signOut(): Promise<void> {
  const { error } = await getSupabase().auth.signOut();
  if (error) throw new Error(`Déconnexion impossible : ${error.message}`);
}

export async function getCurrentUser(): Promise<User | null> {
  const { data, error } = await getSupabase().auth.getUser();
  if (error && error.name !== "AuthSessionMissingError")
    throw new Error(`Session inaccessible : ${error.message}`);
  return data.user;
}

import { createClient } from "@supabase/supabase-js";
import type { AuthResponse, SupabaseClient, User } from "@supabase/supabase-js";
import type { Database } from "./database.types";

const url = import.meta.env["VITE_SUPABASE_URL"] as string | undefined;
const anonKey = import.meta.env["VITE_SUPABASE_ANON_KEY"] as string | undefined;

export const supabase: SupabaseClient<Database> | null =
  url && anonKey ? createClient<Database>(url, anonKey) : null;

export function getSupabase(): SupabaseClient<Database> {
  if (!supabase) {
    throw new Error(
      "Supabase n'est pas configuré : définissez VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY.",
    );
  }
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

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      form_submissions: {
        Row: { id: string; form_id: string; user_id: string; answers: Json; created_at: string };
        Insert: { form_id: string; user_id: string; answers?: Json };
      };
      forms: {
        Row: {
          id: string;
          slug: string;
          title: string;
          description: string | null;
          schema: Json;
          is_open: boolean;
        };
      };
      poll_responses: {
        Row: {
          id: string;
          poll_id: string;
          option_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: { id?: string; poll_id: string; option_id: string; user_id: string; created_at?: string };
        Update: { option_id?: string };
      };
      poll_options: {
        Row: { id: string; poll_id: string; label: string };
        Insert: { id?: string; poll_id: string; label: string };
        Update: { label?: string };
      };
      profiles: {
        Row: {
          id: string;
          email: string | null;
          first_name: string | null;
          last_name: string | null;
          class_track: string | null;
          age: number | null;
          onboarded: boolean;
          status: "pending" | "approved" | "rejected";
          adhesion_status: boolean;
          created_at: string;
        };
        Insert: {
          id: string;
          email?: string | null;
          first_name?: string | null;
          last_name?: string | null;
          class_track?: string | null;
          age?: number | null;
          onboarded?: boolean;
          status?: "pending" | "approved" | "rejected";
          adhesion_status?: boolean;
          created_at?: string;
        };
        Update: {
          first_name?: string | null;
          last_name?: string | null;
          class_track?: string | null;
          age?: number | null;
          onboarded?: boolean;
          status?: "pending" | "approved" | "rejected";
          adhesion_status?: boolean;
        };
      };
      wellbeing_entries: {
        Row: { id: string; user_id: string; week_start: string; score: number; created_at: string };
      };
      poll_results: {
        Row: { poll_id: string; option_id: string; label: string; response_count: number };
      };
    };
    Views: {
      poll_results: { Row: Database["public"]["Tables"]["poll_results"]["Row"] };
    };
  };
};

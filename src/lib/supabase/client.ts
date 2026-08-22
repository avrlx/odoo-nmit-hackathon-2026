import { createBrowserClient } from "@supabase/ssr";
import { requireSupabaseConfig } from "./config";
import type { Database } from "./types";

export function createClient() {
  const { supabaseUrl, supabasePublishableKey } = requireSupabaseConfig();
  return createBrowserClient<Database>(supabaseUrl, supabasePublishableKey);
}


import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const isSupabaseConfigured = Boolean(
  url && key && url.startsWith("https://")
);

declare global {
  var __qiuiksSupabaseClient: SupabaseClient | undefined;
}

function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;

  if (typeof window === "undefined") {
    return createClient(url, key);
  }

  if (!globalThis.__qiuiksSupabaseClient) {
    globalThis.__qiuiksSupabaseClient = createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: "pkce",
      },
    });
  }

  return globalThis.__qiuiksSupabaseClient;
}

export const supabase = getSupabaseClient();

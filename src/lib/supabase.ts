import { createClient, SupabaseClient } from "@supabase/supabase-js";

let serviceClient: SupabaseClient | null = null;

export function getSupabaseServiceClient() {
  if (serviceClient) return serviceClient;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Supabase env missing: SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  }
  serviceClient = createClient(url, key, {
    auth: { persistSession: false },
    global: { headers: { "X-Client-Info": "sooper-trading-api" } },
  });
  return serviceClient;
}
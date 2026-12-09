// Key-aligned multi-get. The generated kv_store.tsx `mget` returns only existing
// rows in arbitrary order, which breaks index-based lookups. Use this instead.
import { createClient } from "jsr:@supabase/supabase-js@2.49.8";
import { alignRows } from "./validation.ts";

export async function mgetAligned(keys: string[]): Promise<any[]> {
  if (keys.length === 0) return [];
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
  const { data, error } = await supabase.from("kv_store_d2841b3b").select("key, value").in("key", keys);
  if (error) throw new Error(error.message);
  return alignRows(keys, data ?? []);
}

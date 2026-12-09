// Lecture des réglages du site stockés en base (table site_settings).
import { createClient } from "@/lib/supabase/server";

export type Settings = Record<string, string>;

export async function getSettings(): Promise<Settings> {
  const supabase = await createClient();
  const { data } = await supabase.from("site_settings").select("key, value");
  const out: Settings = {};
  for (const row of data ?? []) out[row.key] = row.value ?? "";
  return out;
}

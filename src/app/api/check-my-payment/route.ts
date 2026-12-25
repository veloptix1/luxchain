// Vérifie le paiement d'un membre connecté : lance le scanner et renvoie l'état de sa demande.
import { createClient } from "@/lib/supabase/server";
import { createClient as createAdmin } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Non connecté" }, { status: 401 });

  const { requestId } = await req.json().catch(() => ({}));
  const base = new URL(req.url).origin;
  await fetch(`${base}/api/chain-scan`, {
    headers: { Authorization: `Bearer ${process.env.CRON_SECRET}` }, cache: "no-store",
  }).catch(() => null);

  const admin = createAdmin(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } });
  const { data } = await admin.from("payment_requests").select("status")
    .eq("id", requestId).eq("user_id", user.id).maybeSingle();
  return Response.json({ status: data?.status ?? null });
}

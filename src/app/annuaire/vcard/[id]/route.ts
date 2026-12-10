// Renvoie la fiche d'un contact au format .vcf, pour l'enregistrer dans le téléphone.
import { createClient } from "@/lib/supabase/server";
import { buildVcard } from "@/lib/vcard";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new Response("Non autorisé", { status: 401 });

  const { data: c } = await supabase
    .from("directory_contacts")
    .select("full_name, phone, email")
    .eq("id", id)
    .maybeSingle();
  if (!c) return new Response("Contact introuvable", { status: 404 });

  return new Response(buildVcard(c), {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `attachment; filename="contact.vcf"`,
    },
  });
}

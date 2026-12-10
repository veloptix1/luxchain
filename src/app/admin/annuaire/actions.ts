"use server";
// Import d'un fichier .vcf par lots de 500, réservé à l'admin.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, lisible } from "../shared";
import { parseVcf } from "@/lib/vcard";

function fin(type: "ok" | "err", msg: string): never {
  revalidatePath("/annuaire");
  redirect(`/admin/annuaire?${type}=${encodeURIComponent(msg)}`);
}

export async function importContacts(fd: FormData) {
  const { supabase } = await requireAdmin();
  if (fd.get("consent") !== "on") fin("err", "Confirmez que les personnes ont donné leur accord.");

  let type: "ok" | "err" = "ok";
  let msg = "Import terminé.";
  try {
    const file = fd.get("file");
    if (!(file instanceof File) || file.size === 0) throw new Error("Choisissez un fichier .vcf.");

    const contacts = parseVcf(await file.text());
    if (contacts.length === 0) throw new Error("Aucun contact valide trouvé dans ce fichier.");

    let added = 0;
    for (let i = 0; i < contacts.length; i += 500) {
      const { data, error } = await supabase.rpc("admin_import_contacts", {
        p_rows: contacts.slice(i, i + 500).map((c) => ({ name: c.name, phone: c.phone, email: c.email ?? null })),
      });
      if (error) throw new Error(error.message);
      added += Number(data ?? 0);
    }
    msg = `${contacts.length} contacts lus, ${added} ajoutés (les doublons sont ignorés).`;
  } catch (e) {
    type = "err";
    msg = lisible((e as Error).message);
  }
  fin(type, msg);
}

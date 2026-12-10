// Annuaire des membres ayant donné leur accord. Recherche et pagination côté serveur.
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import InfoPage, { Note } from "../components/InfoPage";
import s from "./annuaire.module.css";

const PAGE_SIZE = 20;

type Props = { searchParams: Promise<{ q?: string; page?: string }> };
type Contact = { id: string; full_name: string; phone: string };

export default async function Annuaire({ searchParams }: Props) {
  const sp = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data: me } = await supabase.from("profiles").select("is_active").eq("id", user.id).single();
  if (!me?.is_active) redirect("/activer");

  // Recherche : on retire les caractères qui casseraient le filtre
  const q = (sp.q ?? "").replace(/[,()%*]/g, "").trim().slice(0, 60);
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const from = (page - 1) * PAGE_SIZE;

  let query = supabase
    .from("directory_contacts")
    .select("id, full_name, phone", { count: "exact" })
    .eq("is_public", true)
    .order("full_name")
    .range(from, from + PAGE_SIZE - 1);
  if (q) query = query.or(`full_name.ilike.%${q}%,phone.ilike.%${q}%`);

  const { data, count, error } = await query;
  const contacts = (data ?? []) as Contact[];
  const total = count ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const link = (p: number) => `/annuaire?${new URLSearchParams({ ...(q ? { q } : {}), page: String(p) })}`;

  return (
    <InfoPage title="Annuaire" icon="directory" eyebrow="Communauté">
      <form method="get" className={s.search} role="search">
        <input className={s.input} name="q" defaultValue={q} placeholder="Nom ou numéro" aria-label="Rechercher" />
        <button type="submit" className={s.searchBtn}>Chercher</button>
      </form>

      <p className={s.count}>{total} contact{total > 1 ? "s" : ""}{q ? ` pour « ${q} »` : ""}</p>

      {error && <p className={s.err}>Chargement impossible. Réessayez.</p>}
      {!error && total === 0 && <Note>Aucun contact ne correspond.</Note>}

      <ul className={s.list}>
        {contacts.map((c) => (
          <li key={c.id} className={s.card}>
            <div className={s.info}>
              <span className={s.name}>{c.full_name}</span>
              <span className={s.phone}>+{c.phone}</span>
            </div>
            <div className={s.actions}>
              <a href={`/annuaire/vcard/${c.id}`} className={s.btnGhost} download>Enregistrer</a>
              <a href={`https://wa.me/${c.phone}`} target="_blank" rel="noopener noreferrer" className={s.btnWa}>WhatsApp</a>
            </div>
          </li>
        ))}
      </ul>

      {pages > 1 && (
        <nav className={s.pager} aria-label="Pagination">
          {page > 1 ? <Link href={link(page - 1)} className={s.pageBtn}>Précédent</Link> : <span className={s.pageOff}>Précédent</span>}
          <span className={s.pageInfo}>Page {page} / {pages}</span>
          {page < pages ? <Link href={link(page + 1)} className={s.pageBtn}>Suivant</Link> : <span className={s.pageOff}>Suivant</span>}
        </nav>
      )}
    </InfoPage>
  );
}

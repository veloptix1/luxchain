// Liste de tous les utilisateurs, avec recherche par nom ou e-mail et filtres.
import Link from "next/link";
import AdminShell from "../AdminShell";
import styles from "../control.module.css";
import { requireAdmin, type UserRow } from "../shared";

type Props = {
  searchParams: Promise<{ q?: string; f?: string; ok?: string; err?: string }>;
};

const FILTERS = [
  { key: "all", label: "Tous" },
  { key: "active", label: "Actifs" },
  { key: "pending", label: "Inactifs" },
  { key: "admins", label: "Admins" },
];

export default async function Utilisateurs({ searchParams }: Props) {
  const sp = await searchParams;
  const { supabase } = await requireAdmin();

  const q = (sp.q ?? "").trim();
  const f = FILTERS.some((x) => x.key === sp.f) ? (sp.f as string) : "all";

  const { data, error } = await supabase.rpc("admin_list_users", {
    p_search: q || null,
    p_filter: f,
    p_limit: 200,
    p_offset: 0,
  });
  const users = (data ?? []) as UserRow[];

  const linkFor = (key: string) =>
    `/admin/utilisateurs?f=${key}${q ? `&q=${encodeURIComponent(q)}` : ""}`;

  return (
    <AdminShell title="Utilisateurs" active="/admin/utilisateurs" ok={sp.ok} err={sp.err}>
      <form method="get" className={styles.search} role="search">
        <input type="hidden" name="f" value={f} />
        <input className={styles.input} name="q" defaultValue={q} placeholder="Nom ou e-mail" aria-label="Rechercher un utilisateur" />
        <button type="submit" className={styles.searchBtn}>Chercher</button>
      </form>

      <div className={styles.chips} role="group" aria-label="Filtrer">
        {FILTERS.map((x) => (
          <Link key={x.key} href={linkFor(x.key)} className={`${styles.chip} ${f === x.key ? styles.chipOn : ""}`}>
            {x.label}
          </Link>
        ))}
      </div>

      <p className={styles.muted}>{users.length} résultat{users.length > 1 ? "s" : ""}</p>

      {error && <div className={styles.errMsg}>{error.message}</div>}

      <div className={styles.userList}>
        {users.length === 0 && !error && <div className={styles.empty}>Aucun utilisateur ne correspond.</div>}
        {users.map((u) => (
          <Link key={u.id} href={`/admin/utilisateurs/${u.id}`} className={styles.userRow}>
            <span className={styles.avatar}>{(u.full_name || u.email || "?").charAt(0).toUpperCase()}</span>
            <span className={styles.userInfo}>
              <span className={styles.userName}>{u.full_name || "Sans nom"}</span>
              <span className={styles.muted}>{u.email}</span>
            </span>
            <span className={styles.userRight}>
              <span className={`${styles.pill} ${u.is_active ? styles.pillOn : styles.pillOff}`}>
                {u.is_active ? "Actif" : "Inactif"}
              </span>
              {u.is_admin && <span className={`${styles.pill} ${styles.pillAdmin}`}>Admin</span>}
            </span>
          </Link>
        ))}
      </div>
    </AdminShell>
  );
}

// Historique : filleuls du réseau, puis gains et retraits. Le minage n'est pas affiché.
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import InfoPage, { Card, Para, Note } from "../components/InfoPage";
import styles from "./historique.module.css";

const money = (v: number | string) =>
  Number(v).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const date = (v: string) =>
  new Date(v).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });

const STATUS_RETRAIT: Record<string, { label: string; cls: string }> = {
  pending: { label: "En attente", cls: styles.pillPending },
  approved: { label: "Validé", cls: styles.pillOk },
  paid: { label: "Payé", cls: styles.pillOk },
  rejected: { label: "Refusé", cls: styles.pillBad },
};

function libelleGain(g: { kind: string; level: number | null; tier: string | null }) {
  if (g.kind === "niveau") return `Commission niveau ${g.level}`;
  if (g.kind === "palier") return `Bonus palier ${g.tier}`;
  // Pour un ajustement, la colonne tier porte le motif saisi par l'admin
  return `Ajustement${g.tier ? " : " + g.tier : ""}`;
}

type Member = {
  member_id: string;
  full_name: string | null;
  level: number;
  joined_at: string;
  is_active: boolean;
};

type Gain = {
  id: string;
  kind: string;
  level: number | null;
  tier: string | null;
  amount: number | string;
  created_at: string;
};

type Retrait = {
  id: string;
  amount: number | string;
  status: string;
  created_at: string;
};

export default async function Historique() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data: membersRaw } = await supabase.rpc("get_network_tree", { user_id: user.id });
  const { data: gainsRaw } = await supabase
    .from("commissions")
    .select("id, kind, level, tier, amount, created_at")
    .eq("user_id", user.id)
    .in("kind", ["niveau", "palier", "manuel"])
    .order("created_at", { ascending: false })
    .limit(100);
  const { data: retraitsRaw } = await supabase
    .from("withdrawals")
    .select("id, amount, status, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(100);

  const members = ((membersRaw ?? []) as Member[]).sort(
    (a, b) => new Date(b.joined_at).getTime() - new Date(a.joined_at).getTime()
  );
  const gains = (gainsRaw ?? []) as Gain[];
  const retraits = (retraitsRaw ?? []) as Retrait[];

  return (
    <InfoPage title="Historique" icon="calendar" eyebrow="Mon activité">
      {/* Section 1 : filleuls */}
      <Card title={`Mes filleuls (${members.length})`}>
        {members.length === 0 ? (
          <Para>Vous n’avez pas encore de filleul. Partagez votre lien de parrainage pour commencer.</Para>
        ) : (
          <ul className={styles.list}>
            {members.map((m) => (
              <li key={m.member_id} className={styles.row}>
                <div className={styles.info}>
                  <span className={styles.label}>{m.full_name || "Membre"}</span>
                  <span className={styles.date}>Inscrit le {date(m.joined_at)} · Niveau {m.level}</span>
                </div>
                <span className={`${styles.pill} ${m.is_active ? styles.pillOk : styles.pillOff}`}>
                  {m.is_active ? "Actif" : "En attente"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* Section 2 : gains et retraits */}
      <Card title="Gains et retraits">
        <div className={styles.section}>
          <span className={styles.sub}>Gains</span>
          {gains.length === 0 ? (
            <Note>Aucun gain pour l’instant. Vos commissions apparaîtront ici dès qu’un filleul sera activé.</Note>
          ) : (
            <ul className={styles.list}>
              {gains.map((g) => {
                const n = Number(g.amount);
                return (
                  <li key={g.id} className={styles.row}>
                    <div className={styles.info}>
                      <span className={styles.label}>{libelleGain(g)}</span>
                      <span className={styles.date}>{date(g.created_at)}</span>
                    </div>
                    <span className={`${styles.amount} ${n < 0 ? styles.amountNeg : ""}`}>
                      {n > 0 ? "+" : ""}${money(n)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}

          <span className={styles.sub}>Retraits</span>
          {retraits.length === 0 ? (
            <Note>Aucun retrait pour l’instant.</Note>
          ) : (
            <ul className={styles.list}>
              {retraits.map((r) => {
                const st = STATUS_RETRAIT[r.status] ?? { label: r.status, cls: styles.pillOff };
                return (
                  <li key={r.id} className={styles.row}>
                    <div className={styles.info}>
                      <span className={styles.label}>Retrait</span>
                      <span className={styles.date}>{date(r.created_at)}</span>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                      <span className={styles.amount}>-${money(r.amount)}</span>
                      <span className={`${styles.pill} ${st.cls}`}>{st.label}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </Card>
    </InfoPage>
  );
}

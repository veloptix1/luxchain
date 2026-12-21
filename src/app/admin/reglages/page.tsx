// Réglages du site : coordonnées du support modifiables par l'admin.
import AdminShell from "../AdminShell";
import styles from "../control.module.css";
import { requireAdmin } from "../shared";
import { saveSettings } from "./actions";

type Props = { searchParams: Promise<{ ok?: string; err?: string }> };

export default async function Reglages({ searchParams }: Props) {
  const sp = await searchParams;
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("site_settings").select("key, value");
  const v: Record<string, string> = {};
  for (const r of data ?? []) v[r.key] = r.value ?? "";

  return (
    <AdminShell title="Réglages" active="/admin/reglages" ok={sp.ok} err={sp.err}>
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Coordonnées du support</h2>
        <p className={styles.muted}>Ces informations s’affichent sur la page Support des membres. Laissez un champ vide pour le masquer.</p>

        <form action={saveSettings} className={styles.stack}>
          <label className={styles.field}>
            E-mail
            <input className={styles.input} name="support_email" type="email" defaultValue={v.support_email ?? ""} placeholder="support@exemple.com" />
          </label>
          <label className={styles.field}>
            WhatsApp (numéro avec indicatif, ex. 22890000000)
            <input className={styles.input} name="support_whatsapp" defaultValue={v.support_whatsapp ?? ""} placeholder="22890000000" />
          </label>
          <label className={styles.field}>
            Telegram (nom d’utilisateur, sans @)
            <input className={styles.input} name="support_telegram" defaultValue={v.support_telegram ?? ""} placeholder="luxchain_support" />
          </label>
          <label className={styles.field}>
            Horaires
            <input className={styles.input} name="support_horaires" defaultValue={v.support_horaires ?? ""} placeholder="Lun–Sam, 9h–18h" />
          </label>
          <label className={styles.field}>
            Lien du groupe WhatsApp (vide = masqué)
            <input className={styles.input} name="link_whatsapp_group" defaultValue={v.link_whatsapp_group ?? ""} placeholder="https://chat.whatsapp.com/..." />
          </label>
          <label className={styles.field}>
            Lien du canal Telegram (vide = masqué)
            <input className={styles.input} name="link_telegram_channel" defaultValue={v.link_telegram_channel ?? ""} placeholder="https://t.me/..." />
          </label>
          <button type="submit" className={styles.btnPrimary}>Enregistrer</button>
        </form>
      </section>
    </AdminShell>
  );
}

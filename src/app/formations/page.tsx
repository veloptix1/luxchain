// Formations publiées, visibles par les membres.
import InfoPage, { Note } from "../components/InfoPage";
import { createClient } from "@/lib/supabase/server";
import s from "./formations.module.css";

type F = {
  id: string; title: string; description: string | null; image_url: string | null;
  resource_url: string | null; category: string | null; duration: string | null;
};

export default async function Formations() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("formations")
    .select("id, title, description, image_url, resource_url, category, duration")
    .eq("is_published", true)
    .order("sort_order");
  const list = (data ?? []) as F[];

  return (
    <InfoPage title="Formations" icon="book" eyebrow="Apprendre">
      {list.length === 0 && <Note>Les formations seront publiées ici très bientôt.</Note>}
      {list.map((f) => (
        <article key={f.id} className={s.card}>
          {f.image_url && <img src={f.image_url} alt="" className={s.img} loading="lazy" />}
          <div className={s.body}>
            {f.category && <span className={s.cat}>{f.category}{f.duration ? ` · ${f.duration}` : ""}</span>}
            <h2 className={s.title}>{f.title}</h2>
            {f.description && <p className={s.desc}>{f.description}</p>}
            {f.resource_url && (
              <a href={f.resource_url} target="_blank" rel="noopener noreferrer" className={s.btn}>Accéder à la ressource</a>
            )}
          </div>
        </article>
      ))}
    </InfoPage>
  );
}

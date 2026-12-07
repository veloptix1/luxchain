import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function Dashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/connexion");
  }

  // Récupérer les infos du profil depuis la table "profiles" (à créer dans Supabase)
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  return (
    <div>
      {/* Ton design HTML/CSS ici, avec les données de profile */}
      <h1>Bienvenue, {profile?.full_name || user.email}</h1>
      {/* ... */}
      <form action="/auth/signout" method="post">
        <button type="submit">Déconnexion</button>
      </form>
    </div>
  );
}

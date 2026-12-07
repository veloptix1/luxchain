import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function Dashboard() {
  const supabase = await createClient();
  
  // 1. Sécurité : On vérifie si l'utilisateur est connecté
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    redirect("/connexion");
  }

  // 2. Récupération des données du profil depuis la table "profiles"
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (error || !profile) {
    return <div className="p-8 text-white">Erreur de chargement du profil.</div>;
  }

  // 3. Calcul du solde et des statistiques (valeurs par défaut si la base est vide)
  const balance = profile.balance || 0;
  const directRefs = profile.direct_referrals_count || 0;
  const currentTier = profile.current_tier || "Membre";
  
  // Lien de parrainage dynamique
  const referralLink = `https://luxchain-eight.vercel.app/inscription?ref=${profile.referral_code || ''}`;

  return (
    <div className="min-h-screen bg-[#081630] text-white flex flex-col">
      {/* Header */}
      <header className="flex justify-between items-center p-6 bg-[#0B1B3A] border-b border-white/10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#C8A24A] to-[#9C7A2B] flex items-center justify-center font-bold text-[#0B1B3A] text-xl">
            {profile.full_name?.charAt(0).toUpperCase() || "U"}
          </div>
          <div>
            <p className="text-sm text-gray-400">Bonjour,</p>
            <h1 className="text-lg font-bold">{profile.full_name || "Utilisateur"}</h1>
          </div>
        </div>
        <span className="bg-[#C8A24A]/20 text-[#C8A24A] px-3 py-1 rounded-full text-xs font-bold border border-[#C8A24A]/30">
          {currentTier}
        </span>
      </header>

      {/* Contenu */}
      <main className="flex-1 p-6 space-y-6 max-w-lg mx-auto w-full">
        
        {/* Carte Solde */}
        <div className="bg-gradient-to-br from-[#12285A] to-[#0D1F4A] rounded-2xl p-6 border border-[#C8A24A]/30 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#C8A24A]/10 rounded-full blur-2xl"></div>
          <p className="text-sm text-gray-400 mb-2">Solde disponible</p>
          <div className="text-4xl font-extrabold flex items-baseline gap-2">
            <span className="text-[#C8A24A]">$</span>
            {balance.toFixed(2)}
          </div>
          
          <div className="grid grid-cols-2 gap-3 mt-6">
            <Link href="/activer" className="py-3 rounded-lg bg-[#C8A24A] text-[#0B1B3A] font-bold text-center text-sm hover:bg-[#F3E1A6] transition">
              Activer mon compte
            </Link>
            <button className="py-3 rounded-lg bg-white/5 border border-white/10 font-bold text-sm hover:bg-white/10 transition">
              Retirer (USDT)
            </button>
          </div>
        </div>

        {/* Statistiques Réseau */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white/5 rounded-xl p-4 border border-white/10">
            <p className="text-xs text-gray-400 mb-1">Filleuls Directs</p>
            <p className="text-2xl font-bold">{directRefs}</p>
          </div>
          <div className="bg-white/5 rounded-xl p-4 border border-white/10">
            <p className="text-xs text-gray-400 mb-1">Statut Compte</p>
            <p className={`text-lg font-bold ${profile.is_active ? 'text-green-400' : 'text-red-400'}`}>
              {profile.is_active ? "Actif" : "Inactif"}
            </p>
          </div>
        </div>

        {/* Lien de Parrainage */}
        <div className="bg-white/5 rounded-xl p-4 border border-white/10">
          <p className="text-sm font-bold mb-2">Mon lien de parrainage</p>
          <div className="flex gap-2">
            <input 
              type="text" 
              readOnly 
              value={referralLink} 
              className="flex-1 bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-300"
            />
            <button className="px-4 py-2 bg-[#C8A24A] text-[#0B1B3A] rounded-lg font-bold text-sm">
              Copier
            </button>
          </div>
        </div>

        {/* Déconnexion */}
        <form action="/auth/signout" method="post">
          <button className="w-full py-3 rounded-lg bg-red-500/10 text-red-400 font-bold border border-red-500/20 hover:bg-red-500/20 transition">
            Se déconnecter
          </button>
        </form>

      </main>
    </div>
  );
}

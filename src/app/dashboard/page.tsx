import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function Dashboard() {
  const supabase = await createClient();
  
  // 1. Vérification stricte de l'utilisateur
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/connexion");
  }

  // 2. Récupération du profil avec gestion d'erreur
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle(); // Utilise maybeSingle pour éviter les erreurs si le profil n'existe pas encore

  // 3. Valeurs par défaut si le profil n'est pas encore créé
  const fullName = profile?.full_name || user.email?.split('@')[0] || "Utilisateur";
  const balance = profile?.balance ?? 0;
  const directRefs = profile?.direct_referrals_count ?? 0;
  const currentTier = profile?.current_tier || "Membre";
  const isActive = profile?.is_active ?? false;
  const referralCode = profile?.referral_code || "CODE-EN-ATTENTE";

  const referralLink = `https://luxchain-eight.vercel.app/inscription?ref=${referralCode}`;

  return (
    <div className="min-h-screen bg-[#081630] text-white flex flex-col font-sans">
      <header className="flex justify-between items-center p-6 bg-[#0B1B3A] border-b border-white/10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#C8A24A] to-[#9C7A2B] flex items-center justify-center font-bold text-[#0B1B3A] text-xl shadow-lg">
            {fullName.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-sm text-gray-400">Bonjour,</p>
            <h1 className="text-lg font-bold">{fullName}</h1>
          </div>
        </div>
        <span className="bg-[#C8A24A]/20 text-[#C8A24A] px-3 py-1.5 rounded-full text-xs font-bold border border-[#C8A24A]/30">
          {currentTier}
        </span>
      </header>

      <main className="flex-1 p-6 space-y-6 max-w-lg mx-auto w-full">
        <div className="bg-gradient-to-br from-[#12285A] to-[#0D1F4A] rounded-3xl p-6 border border-[#C8A24A]/30 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#C8A24A]/10 rounded-full blur-2xl"></div>
          <p className="text-sm text-gray-400 mb-2">Solde disponible</p>
          <div className="text-4xl font-extrabold flex items-baseline gap-2 mb-6">
            <span className="text-[#C8A24A]">$</span>
            {Number(balance).toFixed(2)}
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <Link href="/activer" className="py-3 rounded-xl bg-[#C8A24A] text-[#0B1B3A] font-bold text-sm hover:bg-[#F3E1A6] transition text-center">
              Activer
            </Link>
            <button className="py-3 rounded-xl bg-white/5 border border-white/10 font-bold text-sm hover:bg-white/10 transition">
              Retrait
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white/5 rounded-2xl p-5 border border-white/10">
            <p className="text-xs text-gray-400 mb-1">Réseau Direct</p>
            <p className="text-2xl font-bold">{directRefs}</p>
          </div>
          <div className="bg-white/5 rounded-2xl p-5 border border-white/10">
            <p className="text-xs text-gray-400 mb-1">Statut</p>
            <p className={`text-lg font-bold ${isActive ? 'text-green-400' : 'text-red-400'}`}>
              {isActive ? "Actif" : "Inactif"}
            </p>
          </div>
        </div>

        <div className="bg-white/5 rounded-2xl p-5 border border-white/10">
          <p className="text-sm font-bold mb-3">Mon lien d'invitation</p>
          <div className="flex gap-2">
            <input 
              type="text" 
              readOnly 
              value={referralLink} 
              className="flex-1 bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-sm text-gray-300 outline-none"
            />
          </div>
        </div>

        <form action="/auth/signout" method="post">
          <button className="w-full py-4 rounded-xl bg-red-500/10 text-red-400 font-bold border border-red-500/20 hover:bg-red-500/20 transition">
            Se déconnecter
          </button>
        </form>
      </main>
    </div>
  );
}

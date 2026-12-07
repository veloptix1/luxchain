import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

const TIERS = [
  { name: "Gold", req: 5, reward: 2, icon: "🥇" },
  { name: "Platinum", req: 15, reward: 7.5, icon: "💎" },
  { name: "Diamond", req: 30, reward: 15, icon: "💠" },
  { name: "Elite", req: 200, reward: 100, icon: "👑" },
  { name: "Master", req: 500, reward: 250, icon: "🏆" },
  { name: "Legend", req: 2000, reward: 1000, icon: "🌟" },
];

export default async function Upgrades() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data: profile } = await supabase
    .from("profiles")
    .select("direct_referrals_count")
    .eq("id", user.id)
    .single();

  const refs = profile?.direct_referrals_count || 0;

  return (
    <div className="min-h-screen bg-[#0B1B3A] flex flex-col font-sans">
      <header className="flex justify-between items-center p-6 bg-[#12285A] border-b border-white/10">
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="p-2 rounded-full bg-white/5 hover:bg-white/10 transition">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#C8A24A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          </Link>
          <h1 className="text-xl font-bold text-white">Niveaux & Upgrades</h1>
        </div>
      </header>

      <main className="flex-1 p-4 space-y-4 max-w-lg mx-auto w-full">
        <div className="bg-[#12285A] p-4 rounded-xl border border-white/10 text-center mb-6">
          <p className="text-gray-400 text-sm mb-1">Votre progression</p>
          <p className="text-2xl font-bold text-white">{refs} <span className="text-sm font-normal text-gray-400">filleuls directs</span></p>
        </div>

        {TIERS.map((tier, index) => {
          const isUnlocked = refs >= tier.req;
          const progress = Math.min((refs / tier.req) * 100, 100);

          return (
            <div key={tier.name} className={`p-5 rounded-2xl border transition-all ${isUnlocked ? 'bg-[#C8A24A]/10 border-[#C8A24A]' : 'bg-white/5 border-white/10'}`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${isUnlocked ? 'bg-[#C8A24A]' : 'bg-gray-700'}`}>
                    {tier.icon}
                  </div>
                  <div>
                    <h3 className={`font-bold ${isUnlocked ? 'text-[#C8A24A]' : 'text-white'}`}>{tier.name}</h3>
                    <p className="text-xs text-gray-400">Objectif : {tier.req} filleuls</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-lg font-bold ${isUnlocked ? 'text-[#10B981]' : 'text-gray-500'}`}>${tier.reward}</p>
                  <p className="text-[10px] text-gray-400 uppercase">Bonus</p>
                </div>
              </div>

              <div className="w-full bg-black/30 rounded-full h-2 mb-2">
                <div className={`h-2 rounded-full ${isUnlocked ? 'bg-[#10B981]' : 'bg-[#C8A24A]'}`} style={{ width: `${progress}%` }}></div>
              </div>
              <div className="flex justify-between text-xs text-gray-400">
                <span>{refs} / {tier.req}</span>
                <span className={isUnlocked ? 'text-[#10B981] font-bold' : ''}>{isUnlocked ? 'Débloqué ✓' : 'En cours'}</span>
              </div>
            </div>
          );
        })}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 h-20 bg-[#0B1B3A] border-t border-white/10 flex justify-around items-center pb-safe">
        <Link href="/dashboard" className="flex flex-col items-center gap-1 text-gray-400 hover:text-white transition">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
          <span className="text-[10px] font-bold">Accueil</span>
        </Link>
        <Link href="/reseau" className="flex flex-col items-center gap-1 text-gray-400 hover:text-white transition">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          <span className="text-[10px] font-bold">Réseau</span>
        </Link>
        <Link href="/upgrades" className="flex flex-col items-center gap-1 text-[#C8A24A]">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
          <span className="text-[10px] font-bold">Upgrades</span>
        </Link>
        <Link href="#" className="flex flex-col items-center gap-1 text-gray-400 hover:text-white transition">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>
          <span className="text-[10px] font-bold">Profil</span>
        </Link>
      </nav>
    </div>
  );
}

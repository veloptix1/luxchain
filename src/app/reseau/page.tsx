import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function Reseau() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  // Récupération de l'arbre via la fonction SQL
  const { data: tree } = await supabase.rpc('get_network_tree', { user_id: user.id });

  const levels = [1, 2, 3];
  const levelNames = { 1: "Niveau 1 (Direct)", 2: "Niveau 2", 3: "Niveau 3" };
  const levelCommissions = { 1: 1.50, 2: 1.00, 3: 0.50 };

  return (
    <div className="min-h-screen bg-[#0B1B3A] flex flex-col font-sans">
      {/* Header */}
      <header className="flex justify-between items-center p-6 bg-[#12285A] border-b border-white/10">
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="p-2 rounded-full bg-white/5 hover:bg-white/10 transition">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#C8A24A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          </Link>
          <h1 className="text-xl font-bold text-white">Mon Réseau</h1>
        </div>
      </header>

      <main className="flex-1 p-4 space-y-6 max-w-lg mx-auto w-full">
        {/* Résumé des gains */}
        <div className="bg-gradient-to-br from-[#12285A] to-[#0D1F4A] p-6 rounded-2xl border border-[#C8A24A]/30">
          <p className="text-gray-400 text-sm mb-1">Total des gains réseau</p>
          <div className="text-3xl font-extrabold text-white">
            <span className="text-[#C8A24A]">$</span>
            {tree?.reduce((acc: number, item: any) => acc + item.commission_earned, 0).toFixed(2) || "0.00"}
          </div>
        </div>

        {/* Arbre par niveau */}
        {levels.map((lvl) => {
          const levelMembers = tree?.filter((t: any) => t.level === lvl) || [];
          const totalEarned = levelMembers.reduce((acc: number, item: any) => acc + item.commission_earned, 0);

          return (
            <div key={lvl} className="bg-white/5 rounded-2xl border border-white/10 overflow-hidden">
              <div className="p-4 bg-white/5 border-b border-white/10 flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-white">{levelNames[lvl as keyof typeof levelNames]}</h3>
                  <p className="text-xs text-gray-400">Commission : ${levelCommissions[lvl as keyof typeof levelCommissions].toFixed(2)} / membre actif</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-[#10B981]">+${totalEarned.toFixed(2)}</p>
                  <p className="text-xs text-gray-400">{levelMembers.length} membre(s)</p>
                </div>
              </div>

              <div className="divide-y divide-white/5">
                {levelMembers.length === 0 ? (
                  <div className="p-6 text-center text-gray-500 text-sm">
                    Aucun membre à ce niveau pour l'instant.
                  </div>
                ) : (
                  levelMembers.map((member: any) => (
                    <div key={member.member_id} className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-[#0B1B3A] ${member.is_active ? 'bg-[#10B981]' : 'bg-gray-500'}`}>
                          {member.full_name?.charAt(0).toUpperCase() || "?"}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-white">{member.full_name}</p>
                          <p className="text-xs text-gray-400">
                            Inscrit le {new Date(member.joined_at).toLocaleDateString("fr-FR")}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`text-sm font-bold ${member.is_active ? 'text-[#10B981]' : 'text-gray-500'}`}>
                          {member.is_active ? `+$${member.commission_earned.toFixed(2)}` : "En attente"}
                        </p>
                        <span className={`text-[10px] px-2 py-1 rounded-full ${member.is_active ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}`}>
                          {member.is_active ? "Actif" : "Inactif"}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </main>

      {/* Navigation Basse */}
      <nav className="fixed bottom-0 left-0 right-0 h-20 bg-[#0B1B3A] border-t border-white/10 flex justify-around items-center pb-safe">
        <Link href="/dashboard" className="flex flex-col items-center gap-1 text-gray-400 hover:text-white transition">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
          <span className="text-[10px] font-bold">Accueil</span>
        </Link>
        <Link href="/reseau" className="flex flex-col items-center gap-1 text-[#C8A24A]">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          <span className="text-[10px] font-bold">Réseau</span>
        </Link>
        <Link href="/upgrades" className="flex flex-col items-center gap-1 text-gray-400 hover:text-white transition">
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

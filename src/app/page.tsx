import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0B1B3A] flex flex-col items-center justify-center p-6 text-center text-white">
      <div className="w-20 h-20 bg-gradient-to-br from-[#C8A24A] to-[#9C7A2B] rounded-3xl flex items-center justify-center mb-8 shadow-[0_0_30px_rgba(200,162,74,0.4)]">
        <svg viewBox="0 0 24 24" className="w-10 h-10 fill-none stroke-[#0B1B3A] stroke-[2.5]">
          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
      
      <h1 className="text-4xl font-extrabold mb-4 tracking-tight">
        Bienvenue sur <span className="text-[#C8A24A]">LuxChain</span>
      </h1>
      
      <p className="text-gray-400 max-w-md mb-12 leading-relaxed">
        La plateforme qui connecte l'Afrique aux marchés mondiaux. Rejoignez l'élite financière en toute sécurité.
      </p>

      <div className="flex flex-col gap-4 w-full max-w-xs">
        <Link href="/inscription" className="w-full py-4 rounded-xl bg-[#C8A24A] text-[#0B1B3A] font-bold text-lg hover:bg-[#F3E1A6] transition-colors shadow-lg">
          Créer un compte
        </Link>
        <Link href="/connexion" className="w-full py-4 rounded-xl border border-white/20 text-white font-bold text-lg hover:bg-white/5 transition-colors">
          Se connecter
        </Link>
      </div>
    </div>
  );
}

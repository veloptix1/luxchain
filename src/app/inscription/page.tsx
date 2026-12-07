"use client";

import { useState, useEffect, FormEvent, Suspense } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

const AFRICAN_COUNTRIES = [
  { code: "DZ", name: "Algérie", dial: "+213" }, { code: "AO", name: "Angola", dial: "+244" },
  { code: "BJ", name: "Bénin", dial: "+229" }, { code: "BW", name: "Botswana", dial: "+267" },
  { code: "BF", name: "Burkina Faso", dial: "+226" }, { code: "BI", name: "Burundi", dial: "+257" },
  { code: "CM", name: "Cameroun", dial: "+237" }, { code: "CV", name: "Cap-Vert", dial: "+238" },
  { code: "CF", name: "Rép. Centrafricaine", dial: "+236" }, { code: "KM", name: "Comores", dial: "+269" },
  { code: "CG", name: "Congo", dial: "+242" }, { code: "CD", name: "RD Congo", dial: "+243" },
  { code: "CI", name: "Côte d'Ivoire", dial: "+225" }, { code: "DJ", name: "Djibouti", dial: "+253" },
  { code: "EG", name: "Égypte", dial: "+20" }, { code: "ER", name: "Érythrée", dial: "+291" },
  { code: "SZ", name: "Eswatini", dial: "+268" }, { code: "ET", name: "Éthiopie", dial: "+251" },
  { code: "GA", name: "Gabon", dial: "+241" }, { code: "GM", name: "Gambie", dial: "+220" },
  { code: "GH", name: "Ghana", dial: "+233" }, { code: "GN", name: "Guinée", dial: "+224" },
  { code: "GW", name: "Guinée-Bissau", dial: "+245" }, { code: "GQ", name: "Guinée Équatoriale", dial: "+240" },
  { code: "KE", name: "Kenya", dial: "+254" }, { code: "LS", name: "Lesotho", dial: "+266" },
  { code: "LR", name: "Liberia", dial: "+231" }, { code: "LY", name: "Libye", dial: "+218" },
  { code: "MG", name: "Madagascar", dial: "+261" }, { code: "MW", name: "Malawi", dial: "+265" },
  { code: "ML", name: "Mali", dial: "+223" }, { code: "MA", name: "Maroc", dial: "+212" },
  { code: "MU", name: "Maurice", dial: "+230" }, { code: "MR", name: "Mauritanie", dial: "+222" },
  { code: "MZ", name: "Mozambique", dial: "+258" }, { code: "NA", name: "Namibie", dial: "+264" },
  { code: "NE", name: "Niger", dial: "+227" }, { code: "NG", name: "Nigeria", dial: "+234" },
  { code: "UG", name: "Ouganda", dial: "+256" }, { code: "RW", name: "Rwanda", dial: "+250" },
  { code: "ST", name: "Sao Tomé-et-Principe", dial: "+239" }, { code: "SN", name: "Sénégal", dial: "+221" },
  { code: "SC", name: "Seychelles", dial: "+248" }, { code: "SL", name: "Sierra Leone", dial: "+232" },
  { code: "SO", name: "Somalie", dial: "+252" }, { code: "ZA", name: "Afrique du Sud", dial: "+27" },
  { code: "SS", name: "Soudan du Sud", dial: "+211" }, { code: "SD", name: "Soudan", dial: "+249" },
  { code: "TZ", name: "Tanzanie", dial: "+255" }, { code: "TD", name: "Tchad", dial: "+235" },
  { code: "TG", name: "Togo", dial: "+228" }, { code: "TN", name: "Tunisie", dial: "+216" },
  { code: "ZM", name: "Zambie", dial: "+260" }, { code: "ZW", name: "Zimbabwe", dial: "+263" }
];

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [selectedCountry, setSelectedCountry] = useState<{code: string, name: string, dial: string} | null>(null);
  const [showCountryList, setShowCountryList] = useState(false);

  useEffect(() => {
    const ref = searchParams.get("ref");
    if (ref) setReferralCode(ref);
  }, [searchParams]);

  const handleRegister = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedCountry) {
      setError("Veuillez sélectionner votre pays.");
      return;
    }
    
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const fullName = formData.get("fullName") as string;
    const email = formData.get("email") as string;
    const phone = formData.get("phone") as string;
    const password = formData.get("password") as string;

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone: phone,
          country: selectedCountry.name,
          referred_by_code: referralCode || null,
        },
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      window.location.href = "/dashboard";
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1B3A] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#12285A] rounded-2xl p-8 border border-[#C8A24A]/30 shadow-2xl">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-white mb-2">Créer un compte</h1>
          <p className="text-gray-400 text-sm">Rejoignez LuxChain</p>
        </div>

        {error && <div className="bg-red-500/20 text-red-200 p-3 rounded-lg mb-4 text-sm text-center">{error}</div>}

        <form onSubmit={handleRegister} className="space-y-4">
          <input name="fullName" type="text" required placeholder="Nom complet" className="w-full p-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-400 outline-none focus:border-[#C8A24A]" />
          
          <input name="email" type="email" required placeholder="Adresse e-mail" className="w-full p-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-400 outline-none focus:border-[#C8A24A]" />
          
          {/* SÉLECTEUR DE PAYS PERSONNALISÉ */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowCountryList(!showCountryList)}
              className="w-full p-3 rounded-lg bg-white/5 border border-white/10 text-left text-white outline-none focus:border-[#C8A24A] flex justify-between items-center"
            >
              <span className={selectedCountry ? "text-white" : "text-gray-400"}>
                {selectedCountry ? `${selectedCountry.name} (${selectedCountry.dial})` : "Sélectionnez votre pays"}
              </span>
              <span className="text-gray-400">▼</span>
            </button>
            
            {showCountryList && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-[#0B1B3A] border border-white/10 rounded-lg shadow-xl max-h-60 overflow-y-auto z-50">
                {AFRICAN_COUNTRIES.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => {
                      setSelectedCountry(c);
                      setShowCountryList(false);
                    }}
                    className="w-full p-3 text-left hover:bg-white/10 flex justify-between items-center text-sm border-b border-white/5 last:border-0"
                  >
                    <span className="text-white">{c.name}</span>
                    <span className="text-[#C8A24A] font-semibold">{c.dial}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <input name="phone" type="tel" required placeholder="Numéro de téléphone" className="w-full p-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-400 outline-none focus:border-[#C8A24A]" />

          <input name="password" type="password" required placeholder="Mot de passe" className="w-full p-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-400 outline-none focus:border-[#C8A24A]" />
          
          <input 
            name="referralCode" 
            type="text" 
            placeholder="Code de parrainage (optionnel)" 
            value={referralCode}
            onChange={(e) => setReferralCode(e.target.value)}
            className="w-full p-3 rounded-lg bg-white/5 border border-white/10 text-[#C8A24A] placeholder-gray-400 outline-none focus:border-[#C8A24A]" 
          />

          <button type="submit" disabled={loading} className="w-full py-4 mt-4 rounded-xl bg-[#C8A24A] text-[#0B1B3A] font-bold text-lg hover:bg-[#F3E1A6] transition-colors disabled:opacity-50">
            {loading ? "Création..." : "S'inscrire"}
          </button>
        </form>

        <p className="text-center text-gray-400 mt-6 text-sm">
          Déjà un compte ? <Link href="/connexion" className="text-[#C8A24A] font-semibold hover:underline">Se connecter</Link>
        </p>
      </div>
    </div>
  );
}

export default function Inscription() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0B1B3A] flex items-center justify-center text-white">Chargement...</div>}>
      <RegisterForm />
    </Suspense>
  );
}

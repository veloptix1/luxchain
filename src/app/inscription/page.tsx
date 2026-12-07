"use client";

import { useState, useEffect, FormEvent, Suspense } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

// 1. Le composant qui utilise useSearchParams
function InscriptionForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [referralCode, setReferralCode] = useState("");

  useEffect(() => {
    const ref = searchParams.get("ref");
    if (ref) setReferralCode(ref);
  }, [searchParams]);

  const handleRegister = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const fullName = formData.get("fullName") as string;
    const email = formData.get("email") as string;
    const phone = formData.get("phone") as string;
    const country = formData.get("country") as string;
    const password = formData.get("password") as string;

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone: phone,
          country: country,
          referred_by_code: referralCode || null,
        },
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      router.push("/dashboard");
    }
  };

  return (
    <div className="w-full max-w-md bg-[#081630]/80 backdrop-blur-xl border border-white/10 rounded-[32px] p-8 shadow-2xl z-10 relative">
      <div className="flex flex-col items-center mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight">Créer un compte</h1>
        <p className="text-gray-400 text-sm mt-1">Rejoignez LuxChain</p>
      </div>

      {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-3 rounded-xl mb-4 text-center">{error}</div>}

      <form onSubmit={handleRegister} className="flex flex-col gap-4">
        <input name="fullName" type="text" required placeholder="Nom complet" className="w-full p-4 bg-white/5 rounded-xl border border-white/10 outline-none focus:border-[#C8A24A] text-sm text-white placeholder-gray-500" />
        <input name="email" type="email" required placeholder="Adresse e-mail" className="w-full p-4 bg-white/5 rounded-xl border border-white/10 outline-none focus:border-[#C8A24A] text-sm text-white placeholder-gray-500" />
        <input name="phone" type="tel" required placeholder="Numéro de téléphone" className="w-full p-4 bg-white/5 rounded-xl border border-white/10 outline-none focus:border-[#C8A24A] text-sm text-white placeholder-gray-500" />
        <input name="country" type="text" required placeholder="Pays" className="w-full p-4 bg-white/5 rounded-xl border border-white/10 outline-none focus:border-[#C8A24A] text-sm text-white placeholder-gray-500" />
        <input name="password" type="password" required placeholder="Mot de passe" className="w-full p-4 bg-white/5 rounded-xl border border-white/10 outline-none focus:border-[#C8A24A] text-sm text-white placeholder-gray-500" />
        
        <input 
          name="referralCode" 
          type="text" 
          placeholder="Code de parrainage" 
          value={referralCode}
          onChange={(e) => setReferralCode(e.target.value)}
          className="w-full p-4 bg-white/5 rounded-xl border border-white/10 outline-none focus:border-[#C8A24A] text-[#C8A24A] text-sm placeholder-gray-500" 
        />

        <button type="submit" disabled={loading} className="w-full py-4 mt-2 rounded-xl bg-[#C8A24A] text-[#0B1B3A] font-bold text-lg hover:bg-[#F3E1A6] transition-colors disabled:opacity-50">
          {loading ? "Création..." : "S'inscrire"}
        </button>
      </form>

      <p className="text-center text-gray-400 text-sm mt-6">
        Déjà un compte ? <Link href="/connexion" className="text-[#C8A24A] font-semibold hover:underline">Se connecter</Link>
      </p>
    </div>
  );
}

// 2. Le composant principal qui englobe tout dans Suspense
export default function Inscription() {
  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 bg-[#0B1B3A] text-white font-sans overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-[#C8A24A]/10 rounded-full blur-[100px]"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-[#12285A] rounded-full blur-[100px]"></div>
      
      <Suspense fallback={
        <div className="flex items-center justify-center z-10">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#C8A24A]"></div>
        </div>
      }>
        <InscriptionForm />
      </Suspense>
    </div>
  );
}

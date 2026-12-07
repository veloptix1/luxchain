"use client";

import { useState, useEffect, FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter, useSearchParams } from "next/navigation";

export default function Inscription() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [referralCode, setReferralCode] = useState("");

  // Détection automatique du code de parrainage dans l'URL
  useEffect(() => {
    const ref = searchParams.get("ref");
    if (ref) setReferralCode(ref);
  }, [searchParams]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const fullName = formData.get("fullName") as string;
    const email = formData.get("email") as string;
    const phone = formData.get("phone") as string;
    const country = formData.get("country") as string;
    const password = formData.get("password") as string;
    const confirmPassword = formData.get("confirmPassword") as string;

    // Sécurité : Validation basique
    if (password !== confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      setLoading(false);
      return;
    }

    if (password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      setLoading(false);
      return;
    }

    // Inscription via Supabase
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone: phone,
          country: country,
          referred_by_code: referralCode || null, // On passe le code du parrain aux métadonnées
        },
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      // Succès : Redirection
      router.push("/dashboard");
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1B3A] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#12285A] rounded-2xl p-8 border border-[#C8A24A]/30 shadow-2xl">
        <h1 className="text-2xl font-bold text-white mb-6 text-center">Créer un compte</h1>
        
        {error && <div className="bg-red-500/20 text-red-200 p-3 rounded-lg mb-4 text-sm">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input name="fullName" type="text" placeholder="Nom complet" required className="w-full p-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-400 outline-none focus:border-[#C8A24A]" />
          <input name="email" type="email" placeholder="Adresse e-mail" required className="w-full p-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-400 outline-none focus:border-[#C8A24A]" />
          <input name="phone" type="tel" placeholder="Numéro de téléphone" required className="w-full p-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-400 outline-none focus:border-[#C8A24A]" />
          <input name="country" type="text" placeholder="Pays" required className="w-full p-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-400 outline-none focus:border-[#C8A24A]" />
          
          <input name="password" type="password" placeholder="Mot de passe" required className="w-full p-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-400 outline-none focus:border-[#C8A24A]" />
          <input name="confirmPassword" type="password" placeholder="Répétez le mot de passe" required className="w-full p-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-400 outline-none focus:border-[#C8A24A]" />
          
          <input 
            name="referralCode" 
            type="text" 
            placeholder="Code de parrainage (optionnel)" 
            value={referralCode}
            onChange={(e) => setReferralCode(e.target.value)}
            className="w-full p-3 rounded-lg bg-white/5 border border-white/10 text-[#C8A24A] placeholder-gray-400 outline-none focus:border-[#C8A24A]" 
          />

          <button type="submit" disabled={loading} className="w-full py-4 mt-2 rounded-xl bg-[#C8A24A] text-[#0B1B3A] font-bold text-lg hover:bg-[#F3E1A6] transition-colors disabled:opacity-50">
            {loading ? "Création..." : "S'inscrire"}
          </button>
        </form>

        <p className="text-center text-gray-400 mt-6 text-sm">
          Déjà un compte ? <a href="/connexion" className="text-[#C8A24A] hover:underline">Se connecter</a>
        </p>
      </div>
    </div>
  );
}

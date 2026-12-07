"use client";

import { useState, FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Connexion() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError("Identifiants incorrects. Vérifiez votre e-mail et mot de passe.");
      setLoading(false);
    } else {
      window.location.href = "/dashboard";
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 bg-[#0B1B3A] text-white font-sans overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-[#C8A24A]/10 rounded-full blur-[100px]"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-[#12285A] rounded-full blur-[100px]"></div>

      <div className="w-full max-w-md bg-[#081630]/80 backdrop-blur-xl border border-white/10 rounded-[32px] p-8 shadow-2xl z-10 relative">
        
        <div className="flex flex-col items-center mb-8">
          <h1 className="text-2xl font-extrabold tracking-tight">Lux<span className="text-[#C8A24A]">Chain</span></h1>
          <p className="text-gray-400 text-sm mt-1">Connectez-vous à votre espace</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-3 rounded-xl mb-4 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Adresse e-mail</label>
            <input 
              type="email" 
              required 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-4 bg-white/5 rounded-xl border border-white/10 outline-none focus:border-[#C8A24A] transition-all text-white placeholder-gray-500 text-sm" 
              placeholder="vous@exemple.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Mot de passe</label>
            <input 
              type="password" 
              required 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-4 bg-white/5 rounded-xl border border-white/10 outline-none focus:border-[#C8A24A] transition-all text-white placeholder-gray-500 text-sm" 
              placeholder="Votre mot de passe"
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-4 mt-4 rounded-xl bg-[#C8A24A] text-[#0B1B3A] font-bold text-lg hover:bg-[#F3E1A6] transition-colors disabled:opacity-50"
          >
            {loading ? "Connexion en cours..." : "Se connecter"}
          </button>
        </form>

        <p className="text-center text-gray-400 text-sm mt-6">
          Pas encore de compte ? <Link href="/inscription" className="text-[#C8A24A] font-semibold hover:underline">Créer un compte</Link>
        </p>
      </div>
    </div>
  );
}

"use client";
import { useState, FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function Inscription() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const supabase = createClient();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      // Redirection après inscription (si la confirmation email est désactivée)
      router.push("/dashboard");
    }
  };

  // ... (Colle ici tout le HTML/CSS de ta page inscription.html, 
  // en remplaçant les inputs par ceux gérés par useState, 
  // et le bouton submit par handleSubmit)
  return (
    <div>
      {/* Ton design HTML/CSS ici */}
      <form onSubmit={handleSubmit}>
        <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Nom" required />
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mot de passe" required />
        {error && <p style={{color: 'red'}}>{error}</p>}
        <button type="submit" disabled={loading}>{loading ? "Chargement..." : "S'inscrire"}</button>
      </form>
    </div>
  );
}

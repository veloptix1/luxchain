"use client";

import { useState, FormEvent } from "react";

interface FormData {
  fullName: string;
  email: string;
  phone: string;
  country: string;
  password: string;
  confirmPassword: string;
  refCode: string;
}

export default function Home() {
  const [step, setStep] = useState<number>(1);
  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [formData, setFormData] = useState<FormData>({
    fullName: "", email: "", phone: "", country: "", 
    password: "", confirmPassword: "", refCode: ""
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validateForm = (): boolean => {
    if (!formData.fullName || !formData.email || !formData.phone || !formData.country || !formData.password) {
      setError("Veuillez remplir tous les champs obligatoires."); return false;
    }
    if (!/^[a-zA-ZÀ-ÿ\s\-]{3,50}$/.test(formData.fullName)) {
      setError("Le nom contient des caractères invalides."); return false;
    }
    if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(formData.email)) {
      setError("L'adresse e-mail n'est pas valide."); return false;
    }
    if (!/^\+?[0-9\s\-]{8,15}$/.test(formData.phone)) {
      setError("Le numéro de téléphone n'est pas valide."); return false;
    }
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(formData.password)) {
      setError("Le mot de passe doit contenir 8 caractères, une majuscule, un chiffre et un caractère spécial."); return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Les mots de passe ne correspondent pas."); return false;
    }
    setError(""); return true;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);
    
    setTimeout(() => {
      setIsLoading(false);
      alert("Compte créé avec succès ! Bienvenue sur LuxChain.");
    }, 1500);
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-glow"></div>
      
      <div className="w-full max-w-[420px] bg-white/90 backdrop-blur-xl border border-white/60 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)] rounded-[32px] overflow-hidden relative p-8 min-h-[700px] flex flex-col">
        
        {step === 1 && (
          <div className="flex flex-col items-center justify-center h-full flex-1 animate-[fadeIn_0.4s_ease-out]">
            <div className="w-24 h-24 rounded-[28px] flex items-center justify-center text-4xl mb-8 shadow-lg" style={{ background: 'linear-gradient(135deg, #10b981, #ef4444)' }}>🌍</div>
            <h1 className="text-3xl font-extrabold text-center mb-4 text-slate-900">Bienvenue sur LuxChain</h1>
            <p className="text-center text-slate-500 mb-8 leading-relaxed">La première plateforme qui connecte l'Afrique aux marchés mondiaux en toute sécurité.</p>
            <button onClick={() => setStep(2)} className="w-full py-4 rounded-2xl text-white font-bold text-lg shadow-lg transition-transform active:scale-95" style={{ background: 'linear-gradient(135deg, #10b981, #ef4444)' }}>Continuer</button>
            <button onClick={() => setStep(4)} className="mt-6 text-slate-400 font-medium hover:text-slate-600">Passer</button>
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col items-center justify-center h-full flex-1 animate-[fadeIn_0.4s_ease-out]">
            <div className="w-24 h-24 rounded-[28px] flex items-center justify-center text-4xl mb-8 shadow-lg" style={{ background: 'linear-gradient(135deg, #0ea5e9, #f59e0b)' }}>💵</div>
            <h1 className="text-3xl font-extrabold text-center mb-4 text-slate-900">Transactions en Dollars</h1>
            <p className="text-center text-slate-500 mb-8 leading-relaxed">Effectuez vos dépôts, retraits et transferts en USD avec un taux transparent.</p>
            <button onClick={() => setStep(3)} className="w-full py-4 rounded-2xl text-white font-bold text-lg shadow-lg transition-transform active:scale-95" style={{ background: 'linear-gradient(135deg, #10b981, #ef4444)' }}>Continuer</button>
            <button onClick={() => setStep(4)} className="mt-6 text-slate-400 font-medium hover:text-slate-600">Passer</button>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col items-center justify-center h-full flex-1 animate-[fadeIn_0.4s_ease-out]">
            <div className="w-24 h-24 rounded-[28px] flex items-center justify-center text-4xl mb-8 shadow-lg" style={{ background: 'linear-gradient(135deg, #f59e0b, #10b981)' }}>🔒</div>
            <h1 className="text-3xl font-extrabold text-center mb-4 text-slate-900">Sécurité Maximale</h1>
            <p className="text-center text-slate-500 mb-8 leading-relaxed">Vos fonds et données sont chiffrés de bout en bout par une technologie de pointe.</p>
            <button onClick={() => setStep(4)} className="w-full py-4 rounded-2xl text-white font-bold text-lg shadow-lg transition-transform active:scale-95" style={{ background: 'linear-gradient(135deg, #10b981, #ef4444)' }}>Créer un compte</button>
          </div>
        )}

        {step === 4 && (
          <div className="flex flex-col h-full flex-1 animate-[fadeIn_0.4s_ease-out] overflow-y-auto">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-md" style={{ background: 'linear-gradient(135deg, #0ea5e9, #0369a1)' }}>L</div>
              <h2 className="text-2xl font-extrabold text-[#0ea5e9]">LuxChain</h2>
            </div>
            
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <input name="fullName" type="text" placeholder="Nom complet" required onChange={handleChange} className="w-full p-4 bg-white rounded-[14px] border-2 border-slate-100 outline-none focus:border-[#0ea5e9] focus:ring-4 focus:ring-[#0ea5e9]/10 transition-all text-slate-800 placeholder-slate-400" />
              <input name="email" type="email" placeholder="Adresse e-mail" required onChange={handleChange} className="w-full p-4 bg-white rounded-[14px] border-2 border-slate-100 outline-none focus:border-[#0ea5e9] focus:ring-4 focus:ring-[#0ea5e9]/10 transition-all text-slate-800 placeholder-slate-400" />
              <input name="phone" type="tel" placeholder="Numéro de téléphone" required onChange={handleChange} className="w-full p-4 bg-white rounded-[14px] border-2 border-slate-100 outline-none focus:border-[#0ea5e9] focus:ring-4 focus:ring-[#0ea5e9]/10 transition-all text-slate-800 placeholder-slate-400" />
              
              <select name="country" required onChange={handleChange} className="w-full p-4 bg-white rounded-[14px] border-2 border-slate-100 outline-none focus:border-[#0ea5e9] focus:ring-4 focus:ring-[#0ea5e9]/10 transition-all text-slate-800 appearance-none">
                <option value="" disabled selected hidden>Sélectionnez votre pays</option>
                <option value="CM">🇨🇲 Cameroun (+237)</option>
                <option value="CI">🇨🇮 Côte d'Ivoire (+225)</option>
                <option value="SN">🇸🇳 Sénégal (+221)</option>
                <option value="CD">🇨🇩 RD Congo (+243)</option>
                <option value="FR">🇫🇷 France (+33)</option>
              </select>

              <input name="password" type="password" placeholder="Mot de passe" required onChange={handleChange} className="w-full p-4 bg-white rounded-[14px] border-2 border-slate-100 outline-none focus:border-[#0ea5e9] focus:ring-4 focus:ring-[#0ea5e9]/10 transition-all text-slate-800 placeholder-slate-400" />
              <input name="confirmPassword" type="password" placeholder="Répétez le mot de passe" required onChange={handleChange} className="w-full p-4 bg-white rounded-[14px] border-2 border-slate-100 outline-none focus:border-[#0ea5e9] focus:ring-4 focus:ring-[#0ea5e9]/10 transition-all text-slate-800 placeholder-slate-400" />
              <input name="refCode" type="text" placeholder="Code de parrainage (optionnel)" maxLength={15} onChange={handleChange} className="w-full p-4 bg-white rounded-[14px] border-2 border-slate-100 outline-none focus:border-[#0ea5e9] focus:ring-4 focus:ring-[#0ea5e9]/10 transition-all text-slate-800 placeholder-slate-400" />

              {error && <div className="text-[#ef4444] text-sm text-center font-semibold my-2">{error}</div>}

              <button type="submit" disabled={isLoading} className="w-full py-4 mt-2 rounded-2xl text-white font-bold text-lg shadow-lg transition-transform active:scale-95 disabled:opacity-70" style={{ background: 'linear-gradient(135deg, #10b981, #ef4444)' }}>
                {isLoading ? "Chargement..." : "S'inscrire"}
              </button>
            </form>
            
            <p className="text-[11px] text-slate-400 text-center mt-6">
              En vous inscrivant, vous acceptez nos <a href="#" className="text-[#0ea5e9]">Conditions</a> et notre <a href="#" className="text-[#0ea5e9]">Politique de confidentialité</a>.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

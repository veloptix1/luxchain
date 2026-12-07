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

const AFRICAN_COUNTRIES = [
  { code: "DZ", name: "Algérie", flag: "🇩🇿", dial: "+213" },
  { code: "AO", name: "Angola", flag: "🇦🇴", dial: "+244" },
  { code: "BJ", name: "Bénin", flag: "🇧🇯", dial: "+229" },
  { code: "BW", name: "Botswana", flag: "🇧🇼", dial: "+267" },
  { code: "BF", name: "Burkina Faso", flag: "🇧🇫", dial: "+226" },
  { code: "BI", name: "Burundi", flag: "🇧🇮", dial: "+257" },
  { code: "CM", name: "Cameroun", flag: "🇨🇲", dial: "+237" },
  { code: "CV", name: "Cap-Vert", flag: "🇨🇻", dial: "+238" },
  { code: "CF", name: "Rép. Centrafricaine", flag: "🇨🇫", dial: "+236" },
  { code: "KM", name: "Comores", flag: "🇰🇲", dial: "+269" },
  { code: "CG", name: "Congo", flag: "🇨🇬", dial: "+242" },
  { code: "CD", name: "RD Congo", flag: "🇨🇩", dial: "+243" },
  { code: "CI", name: "Côte d'Ivoire", flag: "🇨🇮", dial: "+225" },
  { code: "DJ", name: "Djibouti", flag: "🇩🇯", dial: "+253" },
  { code: "EG", name: "Égypte", flag: "🇪🇬", dial: "+20" },
  { code: "ER", name: "Érythrée", flag: "🇪🇷", dial: "+291" },
  { code: "SZ", name: "Eswatini", flag: "🇸🇿", dial: "+268" },
  { code: "ET", name: "Éthiopie", flag: "🇪🇹", dial: "+251" },
  { code: "GA", name: "Gabon", flag: "🇬🇦", dial: "+241" },
  { code: "GM", name: "Gambie", flag: "🇬🇲", dial: "+220" },
  { code: "GH", name: "Ghana", flag: "🇬🇭", dial: "+233" },
  { code: "GN", name: "Guinée", flag: "🇬🇳", dial: "+224" },
  { code: "GW", name: "Guinée-Bissau", flag: "🇬🇼", dial: "+245" },
  { code: "GQ", name: "Guinée Équatoriale", flag: "🇬🇶", dial: "+240" },
  { code: "KE", name: "Kenya", flag: "🇰🇪", dial: "+254" },
  { code: "LS", name: "Lesotho", flag: "🇱🇸", dial: "+266" },
  { code: "LR", name: "Liberia", flag: "🇱🇷", dial: "+231" },
  { code: "LY", name: "Libye", flag: "🇱🇾", dial: "+218" },
  { code: "MG", name: "Madagascar", flag: "🇲🇬", dial: "+261" },
  { code: "MW", name: "Malawi", flag: "🇲🇼", dial: "+265" },
  { code: "ML", name: "Mali", flag: "🇲🇱", dial: "+223" },
  { code: "MA", name: "Maroc", flag: "🇲🇦", dial: "+212" },
  { code: "MU", name: "Maurice", flag: "🇲🇺", dial: "+230" },
  { code: "MR", name: "Mauritanie", flag: "🇲🇷", dial: "+222" },
  { code: "MZ", name: "Mozambique", flag: "🇲🇿", dial: "+258" },
  { code: "NA", name: "Namibie", flag: "🇳🇦", dial: "+264" },
  { code: "NE", name: "Niger", flag: "🇳🇪", dial: "+227" },
  { code: "NG", name: "Nigeria", flag: "🇳🇬", dial: "+234" },
  { code: "UG", name: "Ouganda", flag: "🇺🇬", dial: "+256" },
  { code: "RW", name: "Rwanda", flag: "🇷🇼", dial: "+250" },
  { code: "ST", name: "Sao Tomé-et-Principe", flag: "🇸🇹", dial: "+239" },
  { code: "SN", name: "Sénégal", flag: "🇸🇳", dial: "+221" },
  { code: "SC", name: "Seychelles", flag: "🇸🇨", dial: "+248" },
  { code: "SL", name: "Sierra Leone", flag: "🇸🇱", dial: "+232" },
  { code: "SO", name: "Somalie", flag: "🇸🇴", dial: "+252" },
  { code: "ZA", name: "Afrique du Sud", flag: "🇿🇦", dial: "+27" },
  { code: "SS", name: "Soudan du Sud", flag: "🇸🇸", dial: "+211" },
  { code: "SD", name: "Soudan", flag: "🇸🇩", dial: "+249" },
  { code: "TZ", name: "Tanzanie", flag: "🇹🇿", dial: "+255" },
  { code: "TD", name: "Tchad", flag: "🇹🇩", dial: "+235" },
  { code: "TG", name: "Togo", flag: "🇹🇬", dial: "+228" },
  { code: "TN", name: "Tunisie", flag: "🇹🇳", dial: "+216" },
  { code: "ZM", name: "Zambie", flag: "🇿🇲", dial: "+260" },
  { code: "ZW", name: "Zimbabwe", flag: "🇿🇼", dial: "+263" }
];

export default function Home() {
  const [step, setStep] = useState<number>(1);
  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showCountry, setShowCountry] = useState(false);
  
  const [formData, setFormData] = useState<FormData>({
    fullName: "", email: "", phone: "", country: "", 
    password: "", confirmPassword: "", refCode: ""
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const selectCountry = (countryName: string) => {
    setFormData({ ...formData, country: countryName });
    setShowCountry(false);
  };

  const validateForm = (): boolean => {
    if (!formData.fullName || !formData.email || !formData.phone || !formData.country || !formData.password) {
      setError("Veuillez remplir tous les champs."); return false;
    }
    if (!/^[a-zA-ZÀ-ÿ\s\-]{3,50}$/.test(formData.fullName)) {
      setError("Nom invalide."); return false;
    }
    if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(formData.email)) {
      setError("E-mail invalide."); return false;
    }
    if (!/^\+?[0-9\s\-]{8,15}$/.test(formData.phone)) {
      setError("Numéro invalide."); return false;
    }
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(formData.password)) {
      setError("Mot de passe trop faible."); return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Mots de passe différents."); return false;
    }
    setError(""); return true;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      alert("Compte créé avec succès !");
    }, 1500);
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 bg-[#09090b] overflow-hidden selection:bg-amber-500/30">
      
      {/* ORBES LUMINEUX (Effet premium en arrière-plan) */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-emerald-500/20 rounded-full blur-[100px]"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-red-500/20 rounded-full blur-[100px]"></div>
      <div className="absolute top-[30%] right-[10%] w-64 h-64 bg-sky-500/20 rounded-full blur-[100px]"></div>
      <div className="absolute bottom-[20%] left-[20%] w-72 h-72 bg-amber-500/20 rounded-full blur-[100px]"></div>

      {/* CONTENEUR PRINCIPAL (Effet verre noir) */}
      <div className="w-full max-w-[400px] bg-[#121215]/80 backdrop-blur-3xl border border-white/10 shadow-[0_0_50px_-12px_rgba(0,0,0,0.8)] rounded-[40px] overflow-hidden relative p-6 h-[800px] max-h-[90vh] flex flex-col z-10">
        
        {/* ONBOARDING PREMIUM */}
        {step < 4 && (
          <div className="flex flex-col h-full flex-1 relative">
            
            {/* Zone de texte animée */}
            <div key={step} className="flex-1 flex flex-col items-center justify-center animate-in fade-in zoom-in slide-in-from-bottom-4 duration-500 ease-out">
              
              <div className="relative mb-12">
                <div className="absolute inset-0 blur-2xl opacity-50" style={{ background: step === 1 ? '#10b981' : step === 2 ? '#0ea5e9' : '#f59e0b' }}></div>
                <div className="w-28 h-28 rounded-3xl flex items-center justify-center text-6xl shadow-2xl border border-white/20 relative z-10" style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))' }}>
                  {step === 1 ? "🌍" : step === 2 ? "💸" : "🛡️"}
                </div>
              </div>

              <h1 className="text-3xl font-black text-center text-white mb-4 tracking-tight">
                {step === 1 ? "Bienvenue sur LuxChain" : step === 2 ? "Transactions en Dollars" : "Sécurité Inégalée"}
              </h1>
              <p className="text-center text-slate-400 text-sm leading-relaxed max-w-[80%]">
                {step === 1 && "La plateforme qui connecte l'Afrique aux marchés mondiaux. Rejoignez l'élite financière."}
                {step === 2 && "Envoyez, recevez et gérez vos fonds en USD avec une transparence totale."}
                {step === 3 && "Vos données sont protégées par un chiffrement de niveau bancaire."}
              </p>
            </div>

            {/* Contrôles en bas */}
            <div className="mt-auto">
              <div className="flex gap-2 justify-center mb-8">
                {[1, 2, 3].map((i) => (
                  <div key={i} className={`h-1.5 rounded-full transition-all duration-300 ${step === i ? 'w-8 bg-amber-500' : 'w-2 bg-white/20'}`}></div>
                ))}
              </div>
              
              <button 
                onClick={() => setStep(step + 1)} 
                className="w-full py-4 rounded-2xl text-black font-bold text-lg shadow-[0_0_20px_rgba(245,158,11,0.4)] transition-all active:scale-95"
                style={{ background: 'linear-gradient(90deg, #f59e0b, #fbbf24)' }}
              >
                Continuer
              </button>
              <button onClick={() => setStep(4)} className="w-full mt-4 py-2 text-slate-500 font-semibold text-sm hover:text-white transition-colors">
                Passer l'introduction
              </button>
            </div>
          </div>
        )}

        {/* FORMULAIRE D'INSCRIPTION PREMIUM */}
        {step === 4 && (
          <div className="flex flex-col h-full animate-in slide-in-from-right-8 duration-500 overflow-y-auto custom-scrollbar pr-2">
            
            <div className="flex flex-col items-center mb-8 mt-4">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-black text-3xl shadow-[0_0_20px_rgba(16,185,129,0.3)] mb-4" style={{ background: 'linear-gradient(135deg, #10b981, #0ea5e9)' }}>L</div>
              <h2 className="text-2xl font-bold text-white">Créer un compte</h2>
            </div>
            
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              
              <div className="relative">
                <input name="fullName" type="text" placeholder="Nom complet" required onChange={handleChange} className="w-full p-4 bg-white/5 rounded-2xl border border-white/10 outline-none focus:border-emerald-500/50 focus:bg-white/10 transition-all text-white placeholder-slate-500 text-sm" />
              </div>

              <div className="relative">
                <input name="email" type="email" placeholder="Adresse e-mail" required onChange={handleChange} className="w-full p-4 bg-white/5 rounded-2xl border border-white/10 outline-none focus:border-sky-500/50 focus:bg-white/10 transition-all text-white placeholder-slate-500 text-sm" />
              </div>

              <div className="relative">
                <input name="phone" type="tel" placeholder="Numéro de téléphone" required onChange={handleChange} className="w-full p-4 bg-white/5 rounded-2xl border border-white/10 outline-none focus:border-sky-500/50 focus:bg-white/10 transition-all text-white placeholder-slate-500 text-sm" />
              </div>
              
              {/* SELECTEUR DE PAYS */}
              <div className="relative">
                <button type="button" onClick={() => setShowCountry(!showCountry)} className={`w-full p-4 bg-white/5 rounded-2xl border ${showCountry ? 'border-amber-500/50' : 'border-white/10'} outline-none transition-all text-left flex justify-between items-center`}>
                  <span className={formData.country ? "text-white text-sm" : "text-slate-500 text-sm"}>
                    {formData.country || "Sélectionnez votre pays"}
                  </span>
                  <span className={`text-slate-500 text-xs transition-transform ${showCountry ? 'rotate-180' : ''}`}>▼</span>
                </button>
                {showCountry && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-[#1c1c21] border border-white/10 rounded-2xl shadow-2xl max-h-52 overflow-y-auto z-50 custom-scrollbar">
                    {AFRICAN_COUNTRIES.map((c) => (
                      <button key={c.code} type="button" onClick={() => selectCountry(c.name)} className="w-full p-3 text-left hover:bg-white/5 flex items-center gap-3 border-b border-white/5 last:border-0 transition-colors">
                        <span className="text-xl">{c.flag}</span>
                        <span className="font-medium text-slate-300 text-sm">{c.name}</span>
                        <span className="ml-auto text-xs text-slate-500 font-bold">{c.dial}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="relative">
                <input name="password" type="password" placeholder="Mot de passe (8+ car., Maj, Chiffre)" required onChange={handleChange} className="w-full p-4 bg-white/5 rounded-2xl border border-white/10 outline-none focus:border-amber-500/50 focus:bg-white/10 transition-all text-white placeholder-slate-500 text-sm" />
              </div>
              
              <div className="relative">
                <input name="confirmPassword" type="password" placeholder="Confirmez le mot de passe" required onChange={handleChange} className="w-full p-4 bg-white/5 rounded-2xl border border-white/10 outline-none focus:border-amber-500/50 focus:bg-white/10 transition-all text-white placeholder-slate-500 text-sm" />
              </div>

              <div className="relative">
                <input name="refCode" type="text" placeholder="Code de parrainage (Optionnel)" maxLength={15} onChange={handleChange} className="w-full p-4 bg-white/5 rounded-2xl border border-white/10 outline-none focus:border-red-500/50 focus:bg-white/10 transition-all text-white placeholder-slate-500 text-sm" />
              </div>

              {error && <div className="text-red-400 text-xs text-center font-bold bg-red-500/10 p-3 rounded-xl border border-red-500/20">{error}</div>}

              <button type="submit" disabled={isLoading} className="w-full py-4 mt-2 rounded-2xl text-white font-bold text-lg shadow-[0_0_20px_rgba(14,165,233,0.3)] transition-all active:scale-95 disabled:opacity-50" style={{ background: 'linear-gradient(90deg, #0ea5e9, #3b82f6)' }}>
                {isLoading ? "Création en cours..." : "S'inscrire"}
              </button>
            </form>
            
            <div className="mt-auto pt-6 text-center">
              <p className="text-[10px] text-slate-500">
                En continuant, vous acceptez nos <a href="#" className="text-sky-400 hover:text-sky-300">Conditions</a> et notre <a href="#" className="text-sky-400 hover:text-sky-300">Politique</a>.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

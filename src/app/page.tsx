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
    <div className="min-h-screen relative flex items-center justify-center p-4 bg-white overflow-hidden">
      {/* FOND ANIMÉ MULTICOLORE (Vert, Rouge, Or, Bleu Ciel) */}
      <div className="absolute inset-0 z-0 opacity-40">
        <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob" style={{ backgroundColor: '#10b981' }}></div>
        <div className="absolute top-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000" style={{ backgroundColor: '#ef4444' }}></div>
        <div className="absolute bottom-[-20%] left-[20%] w-[50vw] h-[50vw] rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-4000" style={{ backgroundColor: '#f59e0b' }}></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-6000" style={{ backgroundColor: '#0ea5e9' }}></div>
      </div>

      <div className="w-full max-w-[420px] bg-white/80 backdrop-blur-2xl border border-white/50 shadow-2xl rounded-[40px] overflow-hidden relative p-8 min-h-[700px] flex flex-col z-10">
        
        {/* ONBOARDING */}
        {step < 4 && (
          <div className="flex flex-col h-full flex-1 items-center justify-center animate-in fade-in zoom-in duration-500">
            <div className="w-28 h-28 rounded-[32px] flex items-center justify-center text-5xl mb-8 shadow-2xl transform rotate-3 hover:rotate-0 transition-transform" style={{ background: 'linear-gradient(135deg, #10b981, #ef4444, #f59e0b)' }}>
              {step === 1 ? "🌍" : step === 2 ? "💸" : "🛡️"}
            </div>
            <h1 className="text-4xl font-black text-center mb-4 text-transparent bg-clip-text" style={{ backgroundImage: 'linear-gradient(to right, #0ea5e9, #10b981)' }}>
              {step === 1 ? "LuxChain" : step === 2 ? "USD & Afrique" : "Sécurité"}
            </h1>
            <p className="text-center text-slate-600 font-medium mb-10 leading-relaxed text-lg">
              {step === 1 && "Connectez l'Afrique aux marchés mondiaux en quelques secondes."}
              {step === 2 && "Transactions en Dollars, transferts rapides et taux transparents."}
              {step === 3 && "Vos données et vos fonds sont chiffrés avec la technologie militaire."}
            </p>
            <button onClick={() => setStep(step + 1)} className="w-full py-4 rounded-2xl text-white font-bold text-lg shadow-xl shadow-emerald-500/30 transition-transform active:scale-95" style={{ background: 'linear-gradient(135deg, #10b981, #0ea5e9)' }}>
              Continuer
            </button>
            <button onClick={() => setStep(4)} className="mt-6 text-slate-500 font-bold hover:text-slate-800 transition-colors">Passer l'introduction</button>
          </div>
        )}

        {/* INSCRIPTION */}
        {step === 4 && (
          <div className="flex flex-col h-full flex-1 animate-in slide-in-from-right duration-500 overflow-y-auto pr-2 custom-scrollbar">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-lg" style={{ background: 'linear-gradient(135deg, #f59e0b, #ef4444)' }}>L</div>
              <div>
                <h2 className="text-2xl font-black text-slate-900 leading-none">LuxChain</h2>
                <span className="text-xs font-bold text-amber-500 uppercase tracking-wider">Rejoignez-nous</span>
              </div>
            </div>
            
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <input name="fullName" type="text" placeholder="Nom complet" required onChange={handleChange} className="w-full p-4 bg-slate-50 rounded-2xl border-2 border-slate-200 outline-none focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-400/20 transition-all text-slate-800 placeholder-slate-400 font-medium" />
              <input name="email" type="email" placeholder="Adresse e-mail" required onChange={handleChange} className="w-full p-4 bg-slate-50 rounded-2xl border-2 border-slate-200 outline-none focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-400/20 transition-all text-slate-800 placeholder-slate-400 font-medium" />
              <input name="phone" type="tel" placeholder="Numéro de téléphone" required onChange={handleChange} className="w-full p-4 bg-slate-50 rounded-2xl border-2 border-slate-200 outline-none focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-400/20 transition-all text-slate-800 placeholder-slate-400 font-medium" />
              
              {/* SELECTEUR DE PAYS CUSTOMISÉ */}
              <div className="relative">
                <button type="button" onClick={() => setShowCountry(!showCountry)} className="w-full p-4 bg-slate-50 rounded-2xl border-2 border-slate-200 outline-none focus:border-amber-400 transition-all text-left flex justify-between items-center">
                  <span className={formData.country ? "text-slate-800 font-medium" : "text-slate-400 font-medium"}>
                    {formData.country || "Sélectionnez votre pays"}
                  </span>
                  <span className="text-slate-400">▼</span>
                </button>
                {showCountry && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-100 rounded-2xl shadow-2xl max-h-60 overflow-y-auto z-50">
                    {AFRICAN_COUNTRIES.map((c) => (
                      <button key={c.code} type="button" onClick={() => selectCountry(c.name)} className="w-full p-4 text-left hover:bg-slate-50 flex items-center gap-3 border-b border-slate-50 last:border-0">
                        <span className="text-2xl">{c.flag}</span>
                        <span className="font-medium text-slate-700">{c.name}</span>
                        <span className="ml-auto text-sm text-slate-400 font-bold">{c.dial}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <input name="password" type="password" placeholder="Mot de passe (8+ car., 1 Maj, 1 Chiffre, 1 Spé)" required onChange={handleChange} className="w-full p-4 bg-slate-50 rounded-2xl border-2 border-slate-200 outline-none focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-400/20 transition-all text-slate-800 placeholder-slate-400 font-medium text-sm" />
              <input name="confirmPassword" type="password" placeholder="Répétez le mot de passe" required onChange={handleChange} className="w-full p-4 bg-slate-50 rounded-2xl border-2 border-slate-200 outline-none focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-400/20 transition-all text-slate-800 placeholder-slate-400 font-medium" />
              <input name="refCode" type="text" placeholder="Code de parrainage (optionnel)" maxLength={15} onChange={handleChange} className="w-full p-4 bg-slate-50 rounded-2xl border-2 border-slate-200 outline-none focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-400/20 transition-all text-slate-800 placeholder-slate-400 font-medium" />

              {error && <div className="text-red-500 text-sm text-center font-bold bg-red-50 p-3 rounded-xl border border-red-100">{error}</div>}

              <button type="submit" disabled={isLoading} className="w-full py-4 mt-2 rounded-2xl text-white font-bold text-lg shadow-xl shadow-sky-500/30 transition-transform active:scale-95 disabled:opacity-70" style={{ background: 'linear-gradient(135deg, #0ea5e9, #10b981)' }}>
                {isLoading ? "Création..." : "Créer mon compte"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

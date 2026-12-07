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
  { code: "DZ", name: "Algérie", dial: "+213" },
  { code: "AO", name: "Angola", dial: "+244" },
  { code: "BJ", name: "Bénin", dial: "+229" },
  { code: "BW", name: "Botswana", dial: "+267" },
  { code: "BF", name: "Burkina Faso", dial: "+226" },
  { code: "BI", name: "Burundi", dial: "+257" },
  { code: "CM", name: "Cameroun", dial: "+237" },
  { code: "CV", name: "Cap-Vert", dial: "+238" },
  { code: "CF", name: "Rép. Centrafricaine", dial: "+236" },
  { code: "KM", name: "Comores", dial: "+269" },
  { code: "CG", name: "Congo", dial: "+242" },
  { code: "CD", name: "RD Congo", dial: "+243" },
  { code: "CI", name: "Côte d'Ivoire", dial: "+225" },
  { code: "DJ", name: "Djibouti", dial: "+253" },
  { code: "EG", name: "Égypte", dial: "+20" },
  { code: "ER", name: "Érythrée", dial: "+291" },
  { code: "SZ", name: "Eswatini", dial: "+268" },
  { code: "ET", name: "Éthiopie", dial: "+251" },
  { code: "GA", name: "Gabon", dial: "+241" },
  { code: "GM", name: "Gambie", dial: "+220" },
  { code: "GH", name: "Ghana", dial: "+233" },
  { code: "GN", name: "Guinée", dial: "+224" },
  { code: "GW", name: "Guinée-Bissau", dial: "+245" },
  { code: "GQ", name: "Guinée Équatoriale", dial: "+240" },
  { code: "KE", name: "Kenya", dial: "+254" },
  { code: "LS", name: "Lesotho", dial: "+266" },
  { code: "LR", name: "Liberia", dial: "+231" },
  { code: "LY", name: "Libye", dial: "+218" },
  { code: "MG", name: "Madagascar", dial: "+261" },
  { code: "MW", name: "Malawi", dial: "+265" },
  { code: "ML", name: "Mali", dial: "+223" },
  { code: "MA", name: "Maroc", dial: "+212" },
  { code: "MU", name: "Maurice", dial: "+230" },
  { code: "MR", name: "Mauritanie", dial: "+222" },
  { code: "MZ", name: "Mozambique", dial: "+258" },
  { code: "NA", name: "Namibie", dial: "+264" },
  { code: "NE", name: "Niger", dial: "+227" },
  { code: "NG", name: "Nigeria", dial: "+234" },
  { code: "UG", name: "Ouganda", dial: "+256" },
  { code: "RW", name: "Rwanda", dial: "+250" },
  { code: "ST", name: "Sao Tomé-et-Principe", dial: "+239" },
  { code: "SN", name: "Sénégal", dial: "+221" },
  { code: "SC", name: "Seychelles", dial: "+248" },
  { code: "SL", name: "Sierra Leone", dial: "+232" },
  { code: "SO", name: "Somalie", dial: "+252" },
  { code: "ZA", name: "Afrique du Sud", dial: "+27" },
  { code: "SS", name: "Soudan du Sud", dial: "+211" },
  { code: "SD", name: "Soudan", dial: "+249" },
  { code: "TZ", name: "Tanzanie", dial: "+255" },
  { code: "TD", name: "Tchad", dial: "+235" },
  { code: "TG", name: "Togo", dial: "+228" },
  { code: "TN", name: "Tunisie", dial: "+216" },
  { code: "ZM", name: "Zambie", dial: "+260" },
  { code: "ZW", name: "Zimbabwe", dial: "+263" }
];

// Fonction pour générer le drapeau SVG (basé sur le code pays)
const CountryFlag = ({ code }: { code: string }) => {
  const c = code.toLowerCase();
  if (!/^[a-z]{2}$/.test(c)) return null;
  const l1 = String.fromCharCode(c.charCodeAt(0) + 127397);
  const l2 = String.fromCharCode(c.charCodeAt(1) + 127397);
  return <span className="text-xl leading-none">{l1}{l2}</span>;
};

export default function Home() {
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
      alert("Compte créé avec succès !");
    }, 1500);
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 bg-[#09090b] overflow-hidden selection:bg-amber-500/30">
      
      {/* ORBES LUMINEUX EN ARRIÈRE-PLAN */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px]"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-amber-500/10 rounded-full blur-[120px]"></div>
      <div className="absolute top-[40%] right-[20%] w-64 h-64 bg-sky-500/10 rounded-full blur-[100px]"></div>

      {/* CONTENEUR DE LA PAGE */}
      <div className="w-full max-w-[420px] bg-[#121215] border border-white/5 shadow-2xl rounded-[32px] overflow-hidden relative p-8 z-10">
        
        {/* EN-TÊTE AVEC LOGO PREMIUM */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg mb-4 relative overflow-hidden group">
             {/* Dégradé interne du logo */}
             <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 via-sky-500 to-amber-500 opacity-90 group-hover:opacity-100 transition-opacity"></div>
             {/* Symbole SVG */}
             <svg className="w-8 h-8 text-white relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
             </svg>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">LuxChain</h1>
          <p className="text-sm font-medium text-slate-400 mt-1">Créez votre compte sécurisé</p>
        </div>
        
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          
          {/* Nom */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
            </div>
            <input name="fullName" type="text" placeholder="Nom complet" required onChange={handleChange} className="w-full pl-12 pr-4 py-4 bg-[#1c1c21] rounded-xl border border-white/5 outline-none focus:border-emerald-500/50 focus:bg-[#1c1c21] transition-all text-white placeholder-slate-500 text-sm" />
          </div>

          {/* Email */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
            </div>
            <input name="email" type="email" placeholder="Adresse e-mail" required onChange={handleChange} className="w-full pl-12 pr-4 py-4 bg-[#1c1c21] rounded-xl border border-white/5 outline-none focus:border-sky-500/50 focus:bg-[#1c1c21] transition-all text-white placeholder-slate-500 text-sm" />
          </div>

          {/* Téléphone */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
            </div>
            <input name="phone" type="tel" placeholder="Numéro de téléphone" required onChange={handleChange} className="w-full pl-12 pr-4 py-4 bg-[#1c1c21] rounded-xl border border-white/5 outline-none focus:border-sky-500/50 focus:bg-[#1c1c21] transition-all text-white placeholder-slate-500 text-sm" />
          </div>
          
          {/* Selecteur de pays */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
              <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            </div>
            <button type="button" onClick={() => setShowCountry(!showCountry)} className={`w-full pl-12 pr-4 py-4 bg-[#1c1c21] rounded-xl border ${showCountry ? 'border-amber-500/50' : 'border-white/5'} outline-none transition-all text-left flex justify-between items-center`}>
              <span className={formData.country ? "text-white text-sm" : "text-slate-500 text-sm"}>
                {formData.country || "Sélectionnez votre pays"}
              </span>
              <svg className={`w-4 h-4 text-slate-500 transition-transform ${showCountry ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </button>
            {showCountry && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-[#1c1c21] border border-white/10 rounded-xl shadow-2xl max-h-52 overflow-y-auto z-50 custom-scrollbar">
                {AFRICAN_COUNTRIES.map((c) => (
                  <button key={c.code} type="button" onClick={() => selectCountry(c.name)} className="w-full p-3 text-left hover:bg-white/5 flex items-center gap-3 border-b border-white/5 last:border-0 transition-colors">
                    <CountryFlag code={c.code} />
                    <span className="font-medium text-slate-300 text-sm">{c.name}</span>
                    <span className="ml-auto text-xs text-slate-500 font-bold">{c.dial}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Mot de passe */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
            </div>
            <input name="password" type="password" placeholder="Mot de passe" required onChange={handleChange} className="w-full pl-12 pr-4 py-4 bg-[#1c1c21] rounded-xl border border-white/5 outline-none focus:border-red-500/50 focus:bg-[#1c1c21] transition-all text-white placeholder-slate-500 text-sm" />
          </div>
          
          {/* Confirmation */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            </div>
            <input name="confirmPassword" type="password" placeholder="Répétez le mot de passe" required onChange={handleChange} className="w-full pl-12 pr-4 py-4 bg-[#1c1c21] rounded-xl border border-white/5 outline-none focus:border-red-500/50 focus:bg-[#1c1c21] transition-all text-white placeholder-slate-500 text-sm" />
          </div>

          {/* Code Parrainage */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"></path></svg>
            </div>
            <input name="refCode" type="text" placeholder="Code de parrainage (Optionnel)" maxLength={15} onChange={handleChange} className="w-full pl-12 pr-4 py-4 bg-[#1c1c21] rounded-xl border border-white/5 outline-none focus:border-amber-500/50 focus:bg-[#1c1c21] transition-all text-white placeholder-slate-500 text-sm" />
          </div>

          {error && (
            <div className="text-red-400 text-xs text-center font-bold bg-red-500/10 p-3 rounded-lg border border-red-500/20 flex items-center justify-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              {error}
            </div>
          )}

          <button type="submit" disabled={isLoading} className="w-full py-4 mt-2 rounded-xl text-black font-bold text-lg shadow-[0_0_20px_rgba(16,185,129,0.2)] transition-all active:scale-95 disabled:opacity-50" style={{ background: 'linear-gradient(90deg, #10b981, #34d399)' }}>
            {isLoading ? "Création..." : "S'inscrire"}
          </button>
        </form>
        
        <div className="mt-8 text-center">
          <p className="text-[11px] text-slate-500">
            En continuant, vous acceptez nos <a href="#" className="text-slate-300 hover:text-white transition-colors">Conditions</a> et notre <a href="#" className="text-slate-300 hover:text-white transition-colors">Politique de confidentialité</a>.
          </p>
        </div>

      </div>
    </div>
  );
}

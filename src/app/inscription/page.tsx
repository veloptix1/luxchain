"use client";

import ReferralCapture from "../components/ReferralCapture";
import { useState, useEffect, FormEvent, Suspense } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter, useSearchParams } from "next/navigation";

// Liste des 54 pays d'Afrique
const RAW = "DZ|Algérie|+213;AO|Angola|+244;BJ|Bénin|+229;BW|Botswana|+267;BF|Burkina Faso|+226;BI|Burundi|+257;CM|Cameroun|+237;CV|Cap-Vert|+238;CF|Centrafrique|+236;KM|Comores|+269;CG|Congo|+242;CD|RD Congo|+243;CI|Côte d’Ivoire|+225;DJ|Djibouti|+253;EG|Égypte|+20;ER|Érythrée|+291;SZ|Eswatini|+268;ET|Éthiopie|+251;GA|Gabon|+241;GM|Gambie|+220;GH|Ghana|+233;GN|Guinée|+224;GW|Guinée-Bissau|+245;GQ|Guinée équatoriale|+240;KE|Kenya|+254;LS|Lesotho|+266;LR|Liberia|+231;LY|Libye|+218;MG|Madagascar|+261;MW|Malawi|+265;ML|Mali|+223;MA|Maroc|+212;MU|Maurice|+230;MR|Mauritanie|+222;MZ|Mozambique|+258;NA|Namibie|+264;NE|Niger|+227;NG|Nigeria|+234;UG|Ouganda|+256;RW|Rwanda|+250;ST|Sao Tomé-et-Principe|+239;SN|Sénégal|+221;SC|Seychelles|+248;SL|Sierra Leone|+232;SO|Somalie|+252;ZA|Afrique du Sud|+27;SS|Soudan du Sud|+211;SD|Soudan|+249;TZ|Tanzanie|+255;TD|Tchad|+235;TG|Togo|+228;TN|Tunisie|+216;ZM|Zambie|+260;ZW|Zimbabwe|+263";
const COUNTRIES = RAW.split(";").map(function(s){ var p = s.split("|"); return {code:p[0], name:p[1], dial:p[2]}; }).sort(function(a,b){ return a.name.localeCompare(b.name,"fr"); });
function flag(c: string){ return String.fromCodePoint(...c.split("").map(function(ch){ return 127397 + ch.charCodeAt(0); })); }

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [selectedCountry, setSelectedCountry] = useState<{code: string, name: string, dial: string} | null>(null);
  const [showCountryList, setShowCountryList] = useState(false);
  const [showPw, setShowPw] = useState(false);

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
    <>
      <style>{`
        :root{
          --ink:#0B1B3A; --ink-2:#12285A; --gold:#C8A24A;
          --bg:#F6F5F1; --card:#fff; --text:#0F172A; --muted:#5B6577; --line:#D5DAE3;
          --ok:#0E7C5A; --err:#B42318; --err-bg:#FEF3F2;
          --font:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
        }
        *{margin:0;padding:0;box-sizing:border-box}
        html,body{max-width:100%;overflow-x:hidden}
        body{font-family:var(--font);color:var(--text);background:var(--bg);line-height:1.5;-webkit-tap-highlight-color:transparent}
        button,input,select{font:inherit;color:inherit;max-width:100%}
        svg{max-width:100%}
        :focus-visible{outline:3px solid var(--gold);outline-offset:2px}

        .splash{position:fixed;inset:0;z-index:100;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px; background:radial-gradient(circle at 50% 42%,#173172 0%,var(--ink) 62%);color:#fff;animation:out .6s ease 2.1s forwards}
        @keyframes out{to{opacity:0;visibility:hidden;pointer-events:none}}
        .sp-logo{position:relative;width:140px;height:140px;display:grid;place-items:center}
        .sp-logo .mark{position:relative;z-index:2;width:104px;height:104px;animation:pop .9s cubic-bezier(.2,1.3,.4,1) both,glow 2s ease-in-out .9s infinite}
        @keyframes pop{from{transform:scale(.2) rotate(-70deg);opacity:0}to{transform:none;opacity:1}}
        @keyframes glow{50%{filter:drop-shadow(0 0 18px rgba(200,162,74,.8))}}
        .sp-ring{position:absolute;inset:0;border-radius:50%;border:2px solid rgba(200,162,74,.55);opacity:0;animation:ring 2s ease-out infinite}
        .sp-ring.b{animation-delay:.7s}
        @keyframes ring{0%{transform:scale(.6);opacity:.9}100%{transform:scale(1.9);opacity:0}}
        .sp-arc{position:absolute;inset:0;width:100%;height:100%;animation:spin 1.3s linear infinite}
        @keyframes spin{to{transform:rotate(360deg)}}
        .sp-word{font-size:32px;font-weight:800;letter-spacing:-.5px;opacity:0;animation:up .7s ease .5s forwards}
        .sp-word i{font-style:normal;font-weight:500;color:var(--gold)}
        .sp-tag{margin-top:-14px;color:#9FB0D6;font-size:14px;opacity:0;animation:up .7s ease .8s forwards}
        @keyframes up{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
        .sp-bar{width:170px;height:3px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden}
        .sp-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--gold),#F3E1A6);animation:fill 2s cubic-bezier(.4,0,.2,1) .1s forwards}
        @keyframes fill{to{width:100%}}

        .shell{min-height:100dvh;display:grid;grid-template-columns:minmax(0,1fr)}
        .brand{position:relative;overflow:hidden;display:flex;justify-content:center;color:#fff; background:linear-gradient(160deg,var(--ink) 0%,var(--ink-2) 100%);padding:calc(14px + env(safe-area-inset-top)) 20px 14px}
        .brand::after{content:"";position:absolute;right:-80px;bottom:-120px;width:300px;height:300px;border-radius:50%;border:34px solid rgba(200,162,74,.12);pointer-events:none}
        .logo{position:relative;z-index:1;display:inline-flex;align-items:center;gap:10px;color:#fff;text-decoration:none}
        .logo .mark{width:40px;height:40px;flex:none}
        .word{font-size:22px;font-weight:800;letter-spacing:-.3px}
        .word i{font-style:normal;font-weight:500;color:var(--gold)}
        .pitch,.brand-foot{display:none}

        .panel{display:flex;justify-content:center;min-width:0;padding:24px 16px calc(36px + env(safe-area-inset-bottom))}
        .wrap{width:100%;max-width:440px;min-width:0}
        .t{font-size:25px;letter-spacing:-.5px;line-height:1.2}
        .sub{color:var(--muted);margin:6px 0 22px;font-size:15px}

        .field{margin-bottom:16px;min-width:0}
        label{display:block;font-size:14px;font-weight:600;margin-bottom:6px}
        .ctl{display:block;width:100%;min-width:0;height:52px;background:var(--card);border:1.5px solid var(--line);border-radius:10px;padding:0 14px;font-size:16px;transition:border-color .15s,box-shadow .15s}
        .ctl:hover{border-color:#B7BFCF}
        .ctl:focus{outline:none;border-color:var(--ink);box-shadow:0 0 0 4px rgba(11,27,58,.12)}
        
        /* Correction du sélecteur de pays */
        .country-box{position:relative}
        .country-btn{display:flex;align-items:center;justify-content:space-between;width:100%;height:52px;padding:0 14px;background:var(--card);border:1.5px solid var(--line);border-radius:10px;font-size:16px;cursor:pointer}
        .country-btn:focus{outline:none;border-color:var(--ink);box-shadow:0 0 0 4px rgba(11,27,58,.12)}
        .dropdown{position:absolute;top:100%;left:0;right:0;margin-top:6px;background:#fff;border:1px solid var(--line);border-radius:10px;max-height:200px;overflow-y:auto;z-index:10;box-shadow:0 10px 25px rgba(0,0,0,0.1)}
        .drop-item{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;cursor:pointer;border-bottom:1px solid #f0f0f0;font-size:15px;}
        .drop-item:last-child{border-bottom:0}
        .drop-item:hover{background:#f8f9fa}

        .pw{position:relative}
        .pw .ctl{padding-right:84px}
        .pw button{position:absolute;right:6px;top:6px;height:40px;padding:0 12px;border:0;background:transparent;color:var(--ink);font-weight:600;font-size:14px;border-radius:8px;cursor:pointer}
        .pw button:hover{background:#EEF0F5}

        .actions{display:flex;gap:10px;margin-top:22px}
        .btn{height:54px;border-radius:12px;border:0;font-weight:700;font-size:16px;cursor:pointer;min-width:0;transition:transform .1s,background .2s,opacity .2s;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;width:100%;}
        .btn:active{transform:scale(.98)}
        .btn-primary{background:var(--ink);color:#fff;box-shadow:0 8px 20px -8px rgba(11,27,58,.55)}
        .btn-primary:hover{background:var(--ink-2)}
        .btn[disabled]{opacity:.65;cursor:progress}

        .banner{display:none;background:var(--err-bg);border:1px solid #FECDCA;color:var(--err);border-radius:10px;padding:12px 14px;font-size:14px;font-weight:500;margin-bottom:16px;}
        .banner.show{display:block}
        .login{text-align:center;margin-top:22px;color:var(--muted);font-size:15px}
        .login a{color:var(--ink);font-weight:700;text-decoration:none}
        .login a:hover{text-decoration:underline}
        .secure{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:18px;color:var(--muted);font-size:13px;text-align:center}
        .secure svg{flex:none;width:16px;height:16px;stroke:var(--ok);fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}

        @media (min-width:920px){
          .shell{grid-template-columns:minmax(380px,5fr) minmax(0,7fr)}
          .brand{flex-direction:column;align-items:flex-start;justify-content:flex-start;padding:48px 56px}
          .logo .mark{width:54px;height:54px}
          .word{font-size:28px}
          .pitch{display:block;margin-top:auto;position:relative;z-index:1}
          .headline{font-size:40px;line-height:1.15;letter-spacing:-1.2px;font-weight:750;max-width:14em;color:#fff}
          .lead{margin-top:16px;color:#C4CCDE;font-size:17px;max-width:30em}
          .points{display:grid;gap:14px;margin-top:32px;list-style:none}
          .points li{display:flex;gap:12px;align-items:flex-start;color:#E4E9F5;font-size:15px}
          .points svg{flex:none;width:22px;height:22px;margin-top:1px;stroke:var(--gold);fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
          .brand-foot{display:block;margin-top:auto;padding-top:48px;color:#8D98B3;font-size:13px;position:relative;z-index:1}
          .panel{align-items:center;padding:48px}
          .t{font-size:28px}
        }
        @media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}.splash{display:none}}
      `}</style>

      <div className="splash" aria-hidden="true">
        <div className="sp-logo">
          <span className="sp-ring"></span><span className="sp-ring b"></span>
          <svg className="sp-arc" viewBox="0 0 140 140"><circle cx="70" cy="70" r="66" fill="none" stroke="#C8A24A" strokeWidth="3" strokeLinecap="round" strokeDasharray="95 330"/></svg>
          <svg className="mark" viewBox="0 0 64 64">
            <path d="M32 3.5 56.5 17.7v28.6L32 60.5 7.5 46.3V17.7z" fill="#0D1F4A" stroke="#C8A24A" strokeWidth="3" strokeLinejoin="round"/>
            <g transform="rotate(-30 32 32)" fill="none" strokeLinecap="round">
              <rect x="12" y="23.5" width="25" height="17" rx="8.5" stroke="#C8A24A" strokeWidth="4.5"/>
              <rect x="27" y="23.5" width="25" height="17" rx="8.5" stroke="#0D1F4A" strokeWidth="9"/>
              <rect x="27" y="23.5" width="25" height="17" rx="8.5" stroke="#fff" strokeWidth="4.5"/>
            </g>
          </svg>
        </div>
        <div className="sp-word">Lux<i>Chain</i></div>
        <div className="sp-tag">Votre compte, en toute sécurité</div>
        <div className="sp-bar"><i></i></div>
      </div>

      <div className="shell">
        <aside className="brand">
          <a className="logo" href="/" aria-label="LuxChain, accueil">
            <svg className="mark" viewBox="0 0 64 64" aria-hidden="true">
              <path d="M32 3.5 56.5 17.7v28.6L32 60.5 7.5 46.3V17.7z" fill="#0D1F4A" stroke="#C8A24A" strokeWidth="3" strokeLinejoin="round"/>
              <g transform="rotate(-30 32 32)" fill="none" strokeLinecap="round">
                <rect x="12" y="23.5" width="25" height="17" rx="8.5" stroke="#C8A24A" strokeWidth="4.5"/>
                <rect x="27" y="23.5" width="25" height="17" rx="8.5" stroke="#0D1F4A" strokeWidth="9"/>
                <rect x="27" y="23.5" width="25" height="17" rx="8.5" stroke="#fff" strokeWidth="4.5"/>
              </g>
            </svg>
            <span className="word">Lux<i>Chain</i></span>
          </a>
          <div className="pitch">
            <p className="headline">Votre compte LuxChain est prêt en moins de deux minutes.</p>
            <p className="lead">Inscrivez-vous gratuitement et accédez à tout depuis votre téléphone, où que vous soyez en Afrique.</p>
            <ul className="points">
              <li><svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>Inscription gratuite, sans engagement</li>
              <li><svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>Mot de passe jamais partagé, données protégées</li>
              <li><svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>Disponible dans les 54 pays d’Afrique</li>
            </ul>
          </div>
          <p className="brand-foot">© 2026 LuxChain. Tous droits réservés.</p>
        </aside>

        <main className="panel">
          <div className="wrap">
            <form onSubmit={handleRegister} noValidate>
        <ReferralCapture />
              <h1 className="t">Créer votre compte</h1>
              <p className="sub">Commençons par vos informations personnelles.</p>

              {error && <div className="banner show">{error}</div>}

              <div className="field">
                <label htmlFor="fullName">Nom complet</label>
                <input className="ctl" id="fullName" name="fullName" type="text" placeholder="Ex. Kofi Mensah" required />
              </div>

              <div className="field">
                <label htmlFor="email">Adresse e-mail</label>
                <input className="ctl" id="email" name="email" type="email" placeholder="vous@exemple.com" required />
              </div>

              {/* SÉLECTEUR DE PAYS CUSTOMISÉ */}
              <div className="field country-box">
                <label>Pays</label>
                <button type="button" className="country-btn" onClick={() => setShowCountryList(!showCountryList)}>
                  <span className={selectedCountry ? "text-black" : "text-gray-400"}>
                    {selectedCountry ? `${flag(selectedCountry.code)} ${selectedCountry.name}` : "Sélectionnez votre pays"}
                  </span>
                  <span className="text-gray-400">▼</span>
                </button>
                {showCountryList && (
                  <div className="dropdown">
                    {COUNTRIES.map((c) => (
                      <div key={c.code} className="drop-item" onClick={() => { setSelectedCountry(c); setShowCountryList(false); }}>
                        <span className="text-black">{flag(c.code)} {c.name}</span>
                        <span className="text-gray-500 font-bold">{c.dial}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="field">
                <label htmlFor="phone">Numéro de téléphone</label>
                <div className="flex rounded-lg overflow-hidden border border-[#D5DAE3]">
                  <span className="bg-[#EEF0F5] px-3 py-3 text-sm font-bold text-black border-r border-[#D5DAE3]">{selectedCountry ? selectedCountry.dial : "+--"}</span>
                  <input className="flex-1 p-3 outline-none text-black" id="phone" name="phone" type="tel" placeholder="90 00 00 00" required />
                </div>
              </div>

              <div className="field">
                <label htmlFor="password">Mot de passe</label>
                <div className="pw">
                  <input className="ctl" id="password" name="password" type={showPw ? "text" : "password"} placeholder="8 caractères minimum" required />
                  <button type="button" onClick={() => setShowPw(!showPw)}>{showPw ? "Masquer" : "Afficher"}</button>
                </div>
              </div>

              <div className="field">
                <label htmlFor="ref">Code de parrainage (facultatif)</label>
                <input className="ctl" id="ref" name="referralCode" type="text" value={referralCode} onChange={(e) => setReferralCode(e.target.value)} placeholder="Ex. KOFI2026" />
              </div>

              <div className="actions">
                <button type="submit" disabled={loading} className="btn btn-primary">
                  {loading ? "Création..." : "Créer mon compte"}
                </button>
              </div>

              <p className="login">Vous avez déjà un compte ? <a href="/connexion">Se connecter</a></p>
              <p className="secure">
                <svg viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>
                Connexion sécurisée. Vos données restent confidentielles.
              </p>
            </form>
          </div>
        </main>
      </div>
    </>
  );
}

export default function Inscription() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0B1B3A] flex items-center justify-center text-white">Chargement...</div>}>
      <RegisterForm />
    </Suspense>
  );
}

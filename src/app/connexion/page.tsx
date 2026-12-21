"use client";

import { useState, useEffect, FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { useT } from "@/i18n/useT";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Connexion() {
  const router = useRouter();
  const supabase = createClient();
  const t = useT();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPw, setShowPw] = useState(false);

  // Vide les champs à chaque affichage, y compris au retour arrière (cache du navigateur)
  useEffect(() => {
    setEmail("");
    setPassword("");
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) { setEmail(""); setPassword(""); } };
    window.addEventListener("pageshow", onShow as EventListener);
    return () => window.removeEventListener("pageshow", onShow as EventListener);
  }, []);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(t("cx.bad"));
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
        button,input{font:inherit;color:inherit;max-width:100%}
        svg{max-width:100%}
        :focus-visible{outline:3px solid var(--gold);outline-offset:2px}

        .splash{position:fixed;inset:0;z-index:100;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;
          background:radial-gradient(circle at 50% 42%,#173172 0%,var(--ink) 62%);color:#fff;animation:out .6s ease 2.1s forwards}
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
        .brand{position:relative;overflow:hidden;display:flex;justify-content:center;color:#fff;
          background:linear-gradient(160deg,var(--ink) 0%,var(--ink-2) 100%);padding:calc(14px + env(safe-area-inset-top)) 20px 14px}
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
        .field.bad .ctl{border-color:var(--err);background-color:var(--err-bg)}
        .err{display:none;color:var(--err);font-size:13px;font-weight:500;margin-top:6px;overflow-wrap:anywhere}
        .field.bad .err{display:block}

        .pw{position:relative}
        .pw .ctl{padding-right:84px}
        .pw button{position:absolute;right:6px;top:6px;height:40px;padding:0 12px;border:0;background:transparent;color:var(--ink);font-weight:600;font-size:14px;border-radius:8px;cursor:pointer}
        .pw button:hover{background:#EEF0F5}

        .flex-between{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;margin-top:-6px}
        .check{display:flex;gap:8px;align-items:center;cursor:pointer}
        .check input{appearance:none;-webkit-appearance:none;flex:none;width:18px;height:18px;border:1.5px solid #9AA4B8;border-radius:4px;background:#fff;display:grid;place-items:center;cursor:pointer}
        .check input:checked{background:var(--ink);border-color:var(--ink)}
        .check input:checked::after{content:"";width:4px;height:8px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(45deg) translate(-1px,-1px)}
        .check span{font-size:13px;color:var(--muted);font-weight:500}
        .forgot{font-size:13px;color:var(--ink);font-weight:600;text-decoration:none}
        .forgot:hover{text-decoration:underline}

        .actions{display:flex;gap:10px;margin-top:22px}
        .btn{height:54px;border-radius:12px;border:0;font-weight:700;font-size:16px;cursor:pointer;min-width:0;transition:transform .1s,background .2s,opacity .2s;text-decoration:none;display:inline-flex;align-items:center;justify-content:center}
        .btn:active{transform:scale(.98)}
        .btn-primary{flex:1;background:var(--ink);color:#fff;box-shadow:0 8px 20px -8px rgba(11,27,58,.55)}
        .btn-primary:hover{background:var(--ink-2)}
        .btn[disabled]{opacity:.65;cursor:progress}

        .banner{display:none;background:var(--err-bg);border:1px solid #FECDCA;color:var(--err);border-radius:10px;padding:12px 14px;font-size:14px;font-weight:500;margin-bottom:16px;overflow-wrap:anywhere}
        .banner.show{display:block}
        .register-link{text-align:center;margin-top:22px;color:var(--muted);font-size:15px}
        .register-link a{color:var(--ink);font-weight:700;text-decoration:none}
        .register-link a:hover{text-decoration:underline}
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
        <div className="sp-tag">{t("cx.splash")}</div>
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
            <p className="headline">{t("cx.headline")}</p>
            <p className="lead">{t("cx.lead")}</p>
            <ul className="points">
              <li><svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>{t("cx.p1")}</li>
              <li><svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>{t("cx.p2")}</li>
              <li><svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>{t("cx.p3")}</li>
            </ul>
          </div>
          <p className="brand-foot">© 2026 LuxChain. {t("cx.rights")}</p>
        </aside>

        <main className="panel">
          <div className="wrap">
            <form onSubmit={handleLogin} noValidate autoComplete="off">
              <h1 className="t">{t("cx.title")}</h1>
              <p className="sub">{t("cx.sub")}</p>

              {error && <div className="banner show">{error}</div>}

              <div className="field">
                <label htmlFor="email">{t("cx.email")}</label>
                <input className="ctl" id="email" autoComplete="off" name="lc_email_x" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@exemple.com" required />
              </div>

              <div className="field">
                <label htmlFor="password">{t("cx.password")}</label>
                <div className="pw">
                  <input className="ctl" id="password" autoComplete="new-password" name="lc_pw_x" type={showPw ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t("cx.password_ph")} required />
                  <button type="button" onClick={() => setShowPw(!showPw)}>{showPw ? t("cx.hide") : t("cx.show")}</button>
                </div>
              </div>

              <div className="flex-between">
                <label className="check">
                  <input type="checkbox" />
                  <span>{t("cx.remember")}</span>
                </label>
                <a href="#" className="forgot">{t("cx.forgot")}</a>
              </div>

              <div className="actions">
                <button type="submit" disabled={loading} className="btn btn-primary">
                  {loading ? t("cx.loading") : t("cx.submit")}
                </button>
              </div>

              <p className="register-link">{t("cx.new")} <Link href="/inscription">{t("cx.create")}</Link></p>
              <p className="secure">
                <svg viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>
                {t("cx.secure")}
              </p>
            </form>
          </div>
        </main>
      </div>
    </>
  );
}

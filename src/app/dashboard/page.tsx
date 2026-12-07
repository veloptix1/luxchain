import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function Dashboard() {
  const supabase = await createClient();
  
  // 1. Vérification de la session utilisateur
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  // 2. Récupération du profil
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  // Valeurs par défaut si le profil n'est pas encore synchronisé
  const fullName = profile?.full_name || user.email?.split('@')[0] || "Utilisateur";
  const balance = profile?.balance || 0;
  const directRefs = profile?.direct_referrals_count || 0;
  const currentTier = profile?.current_tier || "Membre";
  const isActive = profile?.is_active || false;
  const referralCode = profile?.referral_code || "LUXCHAIN";

  const referralLink = `https://luxchain-prod.vercel.app/inscription?ref=${referralCode}`;

  return (
    <>
      <style>{`
        :root{
          --ink:#0B1B3A; --ink-2:#12285A; --gold:#C8A24A; --gold-2:#F3E1A6;
          --bg:#081630; --text:#fff; --muted:#9FB0D6; --ok:#10B981; --err:#EF4444;
          --font:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
        }
        *{margin:0;padding:0;box-sizing:border-box}
        html,body{max-width:100%;overflow-x:hidden}
        body{font-family:var(--font);background:var(--bg);color:var(--text);line-height:1.5;-webkit-tap-highlight-color:transparent}
        a{text-decoration:none;color:inherit}
        svg{display:block;max-width:100%}
        button{font:inherit;color:inherit;border:0;background:none;cursor:pointer}

        /* Écran de chargement (Splash) */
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
        .sp-tag{margin-top:-14px;color:var(--muted);font-size:14px;opacity:0;animation:up .7s ease .8s forwards}
        @keyframes up{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
        .sp-bar{width:170px;height:3px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden}
        .sp-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--gold),var(--gold-2));animation:fill 2s cubic-bezier(.4,0,.2,1) .1s forwards}
        @keyframes fill{to{width:100%}}

        /* Layout Dashboard */
        .app{min-height:100dvh;display:flex;flex-direction:column;background:radial-gradient(circle at 50% 0%,rgba(200,162,74,.12) 0%,transparent 60%),linear-gradient(180deg,var(--ink) 0%,var(--bg) 100%)}
        .header{display:flex;justify-content:space-between;align-items:center;padding:calc(20px + env(safe-area-inset-top)) 20px 20px;position:relative;z-index:2}
        .user{display:flex;align-items:center;gap:12px}
        .avatar{width:44px;height:44px;border-radius:50%;background:linear-gradient(135deg,var(--gold),#9C7A2B);display:grid;place-items:center;font-weight:800;font-size:18px;color:var(--ink);box-shadow:0 4px 10px rgba(0,0,0,.3)}
        .user-info .greeting{font-size:13px;color:var(--muted);font-weight:500}
        .user-info .name{font-size:16px;font-weight:700;color:#fff}
        .badge-level{font-size:11px;background:rgba(200,162,74,.2);color:var(--gold);padding:2px 8px;border-radius:10px;font-weight:700;margin-left:6px;border:1px solid rgba(200,162,74,.3)}
        .icon-btn{width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.05);display:grid;place-items:center;border:1px solid rgba(255,255,255,.1);transition:background 0.2s}
        
        .content{flex:1;padding:0 20px 100px;display:flex;flex-direction:column;gap:24px;position:relative;z-index:1}

        /* Carte Solde */
        .balance-card{background:linear-gradient(135deg,var(--ink-2) 0%,#0D1F4A 100%);border-radius:24px;padding:28px 24px;border:1px solid rgba(200,162,74,.3);position:relative;overflow:hidden;box-shadow:0 15px 30px rgba(0,0,0,.4)}
        .balance-card::before{content:"";position:absolute;top:-50px;right:-50px;width:150px;height:150px;border-radius:50%;background:rgba(200,162,74,.15);filter:blur(30px)}
        .balance-label{font-size:14px;color:var(--muted);font-weight:500;margin-bottom:8px;display:flex;align-items:center;gap:8px}
        .balance-amount{font-size:42px;font-weight:800;letter-spacing:-1.5px;line-height:1;margin-bottom:24px;display:flex;align-items:baseline;gap:8px}
        .balance-amount span{font-size:20px;color:var(--gold);font-weight:600}
        
        .card-actions{display:grid;grid-template-columns:1fr 1fr;gap:12px}
        .card-btn{height:48px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);font-size:14px;font-weight:600;display:flex;align-items:center;justify-content:center;gap:8px;transition:background .2s}
        .card-btn.gold{background:var(--gold);color:var(--ink);border:none}
        .card-btn.gold:hover{background:var(--gold-2)}

        /* Statistiques Réseau */
        .network-stats{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px}
        .stat-box{background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.08);border-radius:18px;padding:16px}
        .stat-label{font-size:12px;color:var(--muted);font-weight:600;margin-bottom:4px}
        .stat-val{font-size:24px;font-weight:800;color:#fff}
        .stat-val span{font-size:14px;color:var(--ok);font-weight:600;margin-left:4px}

        .section-title{font-size:18px;font-weight:700;margin-bottom:16px;color:#fff;display:flex;justify-content:space-between;align-items:center}
        .section-title a{font-size:13px;color:var(--gold);font-weight:600}

        /* Lien de parrainage */
        .ref-box{background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.08);border-radius:18px;padding:16px}
        .ref-input{display:flex;gap:8px;margin-top:12px}
        .ref-input input{flex:1;background:rgba(0,0,0,.3);border:1px solid rgba(255,255,255,.1);border-radius:10px;padding:10px 14px;color:var(--muted);font-size:13px;outline:none}
        .ref-input button{background:var(--gold);color:var(--ink);padding:0 16px;border-radius:10px;font-weight:700;font-size:13px}

        /* Navigation Bar */
        .bottom-nav{position:fixed;bottom:0;left:0;right:0;height:calc(70px + env(safe-area-inset-bottom));background:rgba(11,27,58,.85);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border-top:1px solid rgba(255,255,255,.08);display:flex;justify-content:space-around;align-items:center;padding-bottom:env(safe-area-inset-bottom);z-index:10}
        .nav-item{display:flex;flex-direction:column;align-items:center;gap:4px;color:var(--muted);font-size:11px;font-weight:600;transition:color .2s}
        .nav-item.active{color:var(--gold)}
        .nav-item svg{width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}

        @media (min-width:920px){
          .app{max-width:480px;margin:0 auto;border-left:1px solid rgba(255,255,255,.05);border-right:1px solid rgba(255,255,255,.05);box-shadow:0 0 50px rgba(0,0,0,.5)}
          .bottom-nav{max-width:480px;margin:0 auto;left:50%;transform:translateX(-50%);border-radius:24px 24px 0 0;border:1px solid rgba(255,255,255,.08);border-bottom:none}
        }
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
        <div className="sp-tag">Tableau de bord sécurisé</div>
        <div className="sp-bar"><i></i></div>
      </div>

      <div className="app">
        <header className="header">
          <div className="user">
            <div className="avatar">{fullName.charAt(0).toUpperCase()}</div>
            <div className="user-info">
              <div className="greeting">Bonjour,</div>
              <div className="name">{fullName} <span className="badge-level">{currentTier}</span></div>
            </div>
          </div>
          <button className="icon-btn" aria-label="Notifications">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
          </button>
        </header>

        <main className="content">
          <section className="balance-card">
            <div className="balance-label">
              Solde disponible
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
            </div>
            <div className="balance-amount"><span>$</span>{Number(balance).toFixed(2)}</div>
            <div className="card-actions">
              <Link href="/activer" className="card-btn gold">
                Activer
              </Link>
              <button className="card-btn">
                Retrait
              </button>
            </div>
          </section>

          <section>
            <div className="network-stats">
              <div className="stat-box">
                <div className="stat-label">Réseau Direct</div>
                <div className="stat-val">{directRefs} <span>filleuls</span></div>
              </div>
              <div className="stat-box">
                <div className="stat-label">Statut</div>
                <div className={`stat-val ${isActive ? 'text-green-400' : 'text-red-400'}`}>
                  {isActive ? "Actif" : "Inactif"}
                </div>
              </div>
            </div>
          </section>

          <section>
            <div className="section-title">Mon lien de parrainage</div>
            <div className="ref-box">
              <p className="text-sm text-gray-400">Partagez ce lien pour inviter votre réseau.</p>
              <div className="ref-input">
                <input type="text" readOnly value={referralLink} />
                <button>Copier</button>
              </div>
            </div>
          </section>

          <form action="/auth/signout" method="post">
            <button className="w-full py-4 mt-2 rounded-xl bg-red-500/10 text-red-400 font-bold border border-red-500/20 hover:bg-red-500/20 transition">
              Se déconnecter
            </button>
          </form>
        </main>

        <nav className="bottom-nav">
          <a href="/dashboard" className="nav-item active">
            <svg viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
            Accueil
          </a>
          <a href="#" className="nav-item">
            <svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            Réseau
          </a>
          <a href="#" className="nav-item">
            <svg viewBox="0 0 24 24"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
            Formation
          </a>
          <a href="#" className="nav-item">
            <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
            Profil
          </a>
        </nav>
      </div>
    </>
  );
}

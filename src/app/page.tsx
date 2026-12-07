import Link from "next/link";

export default function Home() {
  return (
    <>
      <style>{`
        :root{
          --ink:#0B1B3A; --ink-2:#12285A; --gold:#C8A24A; --gold-2:#F3E1A6;
          --muted:#C4CCDE; --soft:#9FB0D6;
          --font:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
        }
        *{margin:0;padding:0;box-sizing:border-box}
        html,body{height:100%;max-width:100%;overflow-x:hidden}
        body{font-family:var(--font);background:var(--ink);color:#fff;line-height:1.5;-webkit-tap-highlight-color:transparent}
        a{text-decoration:none;color:inherit}
        :focus-visible{outline:3px solid var(--gold);outline-offset:3px}

        /* Écran de chargement */
        .splash{position:fixed;inset:0;z-index:100;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;
          background:radial-gradient(circle at 50% 42%,#173172 0%,var(--ink) 62%);animation:out .6s ease 2.1s forwards}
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
        .sp-tag{margin-top:-14px;color:var(--soft);font-size:14px;opacity:0;animation:up .7s ease .8s forwards}
        @keyframes up{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
        .sp-bar{width:170px;height:3px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden}
        .sp-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--gold),var(--gold-2));animation:fill 2s cubic-bezier(.4,0,.2,1) .1s forwards}
        @keyframes fill{to{width:100%}}

        /* Structure Landing Page */
        .landing{min-height:100dvh;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:40px 24px;
          background:radial-gradient(circle at 50% 10%, rgba(200,162,74,0.15) 0%, transparent 60%), linear-gradient(180deg, var(--ink) 0%, #081630 100%);
          position:relative}
        .logo-big{width:90px;height:90px;margin-bottom:30px;filter:drop-shadow(0 10px 20px rgba(0,0,0,0.3))}
        h1{font-size:42px;font-weight:800;letter-spacing:-1.5px;line-height:1.1;margin-bottom:16px;max-width:12em}
        h1 i{font-style:normal;color:var(--gold)}
        p.lead{font-size:17px;color:var(--muted);max-width:24em;margin-bottom:48px;line-height:1.6}
        .actions{display:flex;flex-direction:column;gap:14px;width:100%;max-width:320px}
        .btn{display:inline-flex;align-items:center;justify-content:center;width:100%;height:58px;border-radius:16px;font-size:16px;font-weight:700;transition:transform .2s, background .2s}
        .btn:active{transform:scale(.98)}
        .btn-gold{background:var(--gold);color:var(--ink);box-shadow:0 10px 25px -5px rgba(200,162,74,.4)}
        .btn-gold:hover{background:var(--gold-2)}
        .btn-outline{background:transparent;color:#fff;border:1.5px solid rgba(255,255,255,.2)}
        .btn-outline:hover{background:rgba(255,255,255,.05)}

        @media (min-width:920px){ h1{font-size:56px} p.lead{font-size:19px} }
        @media (prefers-reduced-motion:reduce){ *{animation:none!important;transition:none!important} .splash{display:none} }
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
        <div className="sp-tag">Votre avenir financier</div>
        <div className="sp-bar"><i></i></div>
      </div>

      <main className="landing">
        <svg className="logo-big" viewBox="0 0 64 64">
          <path d="M32 3.5 56.5 17.7v28.6L32 60.5 7.5 46.3V17.7z" fill="#0D1F4A" stroke="#C8A24A" strokeWidth="3" strokeLinejoin="round"/>
          <g transform="rotate(-30 32 32)" fill="none" strokeLinecap="round">
            <rect x="12" y="23.5" width="25" height="17" rx="8.5" stroke="#C8A24A" strokeWidth="4.5"/>
            <rect x="27" y="23.5" width="25" height="17" rx="8.5" stroke="#0D1F4A" strokeWidth="9"/>
            <rect x="27" y="23.5" width="25" height="17" rx="8.5" stroke="#fff" strokeWidth="4.5"/>
          </g>
        </svg>
        
        <h1>Bienvenue sur <i>LuxChain</i></h1>
        <p className="lead">La plateforme qui connecte l'Afrique aux marchés mondiaux. Rejoignez l'élite financière en toute sécurité.</p>
        
        <div className="actions">
          <Link href="/inscription" className="btn btn-gold">Créer un compte</Link>
          <Link href="/connexion" className="btn btn-outline">Se connecter</Link>
        </div>
      </main>
    </>
  );
}

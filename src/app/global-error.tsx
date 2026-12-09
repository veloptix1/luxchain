"use client";
// Dernier filet de sécurité : remplace tout le document si le layout racine lui-même plante.
// Pas de CSS externe ici, car le layout n'est plus disponible.
export default function ErreurGlobale({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  console.error("[LuxChain] Erreur critique :", error);

  return (
    <html lang="fr">
      <body style={{ margin: 0, minHeight: "100dvh", display: "grid", placeItems: "center", background: "#f4f6fa", fontFamily: "system-ui, sans-serif", color: "#0f172a" }}>
        <main style={{ maxWidth: 420, padding: 32, textAlign: "center", background: "#fff", borderRadius: 24, border: "1px solid #e4e8f0" }}>
          <p style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2, color: "#8a6a22" }}>ERREUR CRITIQUE</p>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: "#0b1b3a" }}>LuxChain est momentanément indisponible</h1>
          <p style={{ fontSize: 14, color: "#64748b" }}>Réessayez dans quelques instants.</p>
          {error.digest && <p style={{ fontSize: 11, color: "#94a3b8" }}>Référence : {error.digest}</p>}
          <button type="button" onClick={() => reset()} style={{ marginTop: 20, height: 50, width: "100%", borderRadius: 14, border: 0, background: "#0b1b3a", color: "#fff", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>
            Réessayer
          </button>
        </main>
      </body>
    </html>
  );
}

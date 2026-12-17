"use client";
// Bouton de minage : déclenche l'animation (jetons USDT, étapes) puis envoie le minage.
import { useState } from "react";
import { mine } from "./actions";
import MineFx from "./MineFx";
import s from "./minefx.module.css";

export default function MineButton() {
  const [busy, setBusy] = useState(false);
  return (
    <>
      <MineFx doneToday={false} mining={busy} />
      <form action={mine} onSubmit={() => setBusy(true)} style={{ width: "100%", display: "flex", justifyContent: "center" }}>
        <button
          type="submit"
          disabled={busy}
          style={{ width: "100%", maxWidth: 320, height: 56, borderRadius: 16, border: 0, cursor: busy ? "default" : "pointer",
            background: "linear-gradient(120deg, #0b1b3a, #12285a)", color: "#f3e1a6", fontSize: 16, fontWeight: 800,
            boxShadow: "0 10px 30px rgba(11,27,58,.35)", opacity: busy ? .7 : 1 }}
        >
          {busy ? "Minage en cours…" : "Miner maintenant"}
        </button>
      </form>
    </>
  );
}

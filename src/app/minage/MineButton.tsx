"use client";
// Bouton de minage : l'animation joue dans le navigateur, puis le minage est envoyé.
import { useRef, useState, useEffect } from "react";
import { mine } from "./actions";
import MineFx from "./MineFx";

const ANIM_MS = 4000;

type Labels = { s1: string; s2: string; s3: string; s4: string; done: string; nextAt: string; inProgress: string; ready: string };

export default function MineButton({ labels }: { labels: Labels & { button: string; busy: string } }) {
  const [busy, setBusy] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  function start(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    timer.current = setTimeout(() => formRef.current?.requestSubmit(), ANIM_MS);
  }

  return (
    <>
      <MineFx doneToday={false} mining={busy} labels={labels} />
      <form ref={formRef} action={mine} style={{ width: "100%", display: "flex", justifyContent: "center" }}>
        <button
          type="button"
          onClick={start}
          disabled={busy}
          style={{ width: "100%", maxWidth: 320, height: 56, borderRadius: 16, border: 0, cursor: busy ? "default" : "pointer",
            background: "linear-gradient(120deg, #0b1b3a, #12285a)", color: "#f3e1a6", fontSize: 16, fontWeight: 800,
            boxShadow: "0 10px 30px rgba(11,27,58,.35)", opacity: busy ? .7 : 1 }}
        >
          {busy ? labels.busy : labels.button}
        </button>
      </form>
    </>
  );
}

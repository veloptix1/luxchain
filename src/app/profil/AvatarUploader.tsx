"use client";
// Photo de profil : aperçu, choix d'un fichier, envoi, suppression. Vérifie le fichier avant l'envoi.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { uploadAvatar, removeAvatar } from "./avatar-actions";

export default function AvatarUploader({ name, current }: { name: string; current: string | null }) {
  const router = useRouter();
  const [preview, setPreview] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setMsg("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) { setMsg("Format accepté : JPG, PNG ou WebP."); return; }
    if (f.size > 2 * 1024 * 1024) { setMsg("Image trop lourde : 2 Mo maximum."); return; }
    setPreview(URL.createObjectURL(f));
    setBusy(true);
    const fd = new FormData();
    fd.append("avatar", f);
    const res = await uploadAvatar(fd);
    setBusy(false);
    setMsg(res.ok ? "Photo mise à jour." : res.error ?? "Erreur.");
    if (res.ok) router.refresh();
  }

  async function onRemove() {
    setBusy(true);
    const res = await removeAvatar();
    setBusy(false);
    setPreview(null);
    setMsg(res.ok ? "Photo supprimée." : res.error ?? "Erreur.");
    if (res.ok) router.refresh();
  }

  const src = preview ?? current;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <div style={{ width: 96, height: 96, borderRadius: "50%", overflow: "hidden", background: "linear-gradient(135deg,#c8a24a,#9c7a2b)", display: "grid", placeItems: "center", color: "#fff", fontSize: 32, fontWeight: 800 }}>
        {src ? <img src={src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : name.charAt(0).toUpperCase()}
      </div>
      <label style={{ height: 44, padding: "0 16px", borderRadius: 14, background: "#0b1b3a", color: "#fff", fontWeight: 700, display: "inline-flex", alignItems: "center", cursor: busy ? "default" : "pointer" }}>
        {busy ? "Envoi…" : "Changer la photo"}
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onPick} disabled={busy} style={{ display: "none" }} />
      </label>
      {current && (
        <button type="button" onClick={onRemove} disabled={busy} style={{ background: "none", border: 0, color: "#dc2626", fontWeight: 600, cursor: "pointer" }}>
          Supprimer la photo
        </button>
      )}
      <span style={{ fontSize: 12, color: "#64748b" }}>JPG, PNG ou WebP · maximum 2 Mo</span>
      {msg && <span role="status" style={{ fontSize: 13, fontWeight: 600, color: msg.includes("mise") || msg.includes("supprimée") ? "#0e9f6e" : "#dc2626" }}>{msg}</span>}
    </div>
  );
}

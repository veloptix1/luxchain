"use client";
// Cloche avec compteur de notifications non lues. Mise à jour toutes les 30 s et au retour sur l'onglet.
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function BellButton() {
  const [count, setCount] = useState(0);

  const refresh = useCallback(async () => {
    const supabase = createClient();
    const { data, error } = await supabase.rpc("unread_notifications_count");
    if (!error && typeof data === "number") setCount(data);
  }, []);

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 30000);
    const onVisible = () => { if (document.visibilityState === "visible") refresh(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", onVisible); };
  }, [refresh]);

  return (
    <Link href="/notifications" aria-label={`Notifications, ${count} non lue${count > 1 ? "s" : ""}`}
      style={{ position: "relative", width: 44, height: 44, borderRadius: 14, display: "grid", placeItems: "center",
               background: "#fff", border: "1px solid #e4e8f0", color: "#0b1b3a", textDecoration: "none" }}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
      {count > 0 && (
        <span style={{ position: "absolute", top: -4, right: -4, minWidth: 18, height: 18, padding: "0 5px", borderRadius: 999,
                       background: "#dc2626", color: "#fff", fontSize: 11, fontWeight: 800, display: "grid", placeItems: "center" }}>
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}

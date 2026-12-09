"use client";
// Garde le code de parrainage de l'URL, puis l'enregistre dès que le membre est connecté.
import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

const KEY = "lc_ref";

export default function ReferralCapture() {
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("ref");
    if (code && /^[A-Za-z0-9_-]{3,15}$/.test(code)) {
      localStorage.setItem(KEY, code.toUpperCase());
    }
    const pending = localStorage.getItem(KEY);
    if (!pending) return;

    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return; // pas encore connecté : on réessaiera à la prochaine page
      const { error } = await supabase.rpc("set_referrer", { p_code: pending });
      if (!error) localStorage.removeItem(KEY);
    });
  }, []);

  return null;
}

"use client";
// Marque les notifications comme lues une fois la page affichée. Une erreur n'affecte pas la page.
import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

export default function MarkRead() {
  useEffect(() => {
    try {
      createClient().rpc("mark_notifications_read").then(() => {}, () => {});
    } catch {
      /* ignoré : le marquage n'est pas indispensable à l'affichage */
    }
  }, []);
  return null;
}

// Lecture d'un fichier .vcf (vCard 3.0 et 4.0). Retourne nom, téléphone et e-mail de chaque carte.

const DEFAULT_CC = "228"; // indicatif appliqué aux numéros à 8 chiffres (Togo)

export type Contact = { name: string; phone: string; email?: string };

function unescapeV(v: string): string {
  return v.replace(/\\n/gi, " ").replace(/\\([,;\\])/g, "$1").trim();
}

export function normalizePhone(raw: string): string {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.length === 8) d = DEFAULT_CC + d;
  return d.length >= 8 && d.length <= 15 ? d : "";
}

export function parseVcf(text: string): Contact[] {
  // Déplie les lignes coupées (une ligne commençant par un espace ou une tabulation continue la précédente)
  const unfolded = text.replace(/\r\n?/g, "\n").replace(/\n[ \t]/g, "");
  const cards = unfolded.split(/BEGIN:VCARD/i).slice(1);
  const out: Contact[] = [];

  for (const card of cards) {
    let name = "";
    let email: string | undefined;
    const phones: string[] = [];

    for (const line of card.split("\n")) {
      const idx = line.indexOf(":");
      if (idx < 0) continue;
      const key = line.slice(0, idx).split(";")[0].toUpperCase();
      const val = line.slice(idx + 1).trim();

      if (key === "FN" && !name) name = unescapeV(val);
      else if (key === "N" && !name) {
        const [last = "", first = ""] = val.split(";");
        name = unescapeV([first, last].filter(Boolean).join(" "));
      } else if (key === "TEL") phones.push(val);
      else if (key === "EMAIL" && !email) email = val.trim();
    }

    const phone = phones.map(normalizePhone).find((p) => p) ?? "";
    if (phone) out.push({ name: name || "Contact", phone, email });
  }
  return out;
}

export function buildVcard(c: { full_name: string; phone: string; email?: string | null }): string {
  const esc = (s: string) => s.replace(/[\\,;]/g, (m) => "\\" + m);
  return [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${esc(c.full_name)}`,
    `TEL;TYPE=CELL:+${c.phone}`,
    c.email ? `EMAIL:${c.email}` : null,
    "END:VCARD",
  ].filter(Boolean).join("\r\n") + "\r\n";
}

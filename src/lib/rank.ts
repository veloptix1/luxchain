// Rang d'un membre : le plus haut rang dont le seuil est atteint.
// Calculé depuis le nombre de filleuls, donc toujours à jour.
export type RankRow = { name: string; referrals_required: number };

export function rankFor(ranks: RankRow[] | null | undefined, refs: number): string | null {
  if (!ranks || ranks.length === 0) return null;
  let best: string | null = null;
  let bestReq = -1;
  for (const r of ranks) {
    const req = Number(r.referrals_required);
    if (req <= refs && req >= bestReq) {
      best = r.name;
      bestReq = req;
    }
  }
  return best;
}

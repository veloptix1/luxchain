// Illustration vectorielle de chaque rang (12 niveaux). Couleur et forme propres à chaque rang.
type Props = { level: number; unlocked: boolean; size?: number };

const PALETTE: Record<number, [string, string]> = {
  1: ["#D6A77A", "#8B5A2B"],   // Bronze
  2: ["#E5E7EB", "#9CA3AF"],   // Argent
  3: ["#FDE68A", "#C8A24A"],   // Or
  4: ["#E2E8F0", "#64748B"],   // Platine
  5: ["#BAE6FD", "#0EA5E9"],   // Diamant
  6: ["#A7F3D0", "#059669"],   // Émeraude
  7: ["#BFDBFE", "#1D4ED8"],   // Saphir
  8: ["#FECACA", "#DC2626"],   // Rubis
  9: ["#FDE68A", "#B45309"],   // Légende
  10: ["#DDD6FE", "#6D28D9"],  // Impérial
  11: ["#FBCFE8", "#BE185D"],  // Couronne
  12: ["#FDF6B2", "#0B1B3A"],  // Empereur
};

function Shape({ level }: { level: number }) {
  switch (level) {
    case 1: return <path d="M32 8 L54 20 V44 L32 56 L10 44 V20 Z" />;
    case 2: return <><path d="M32 6 L52 16 V36 C52 48 42 56 32 60 C22 56 12 48 12 36 V16 Z" /></>;
    case 3: return <polygon points="32,6 40,24 60,26 45,39 50,58 32,48 14,58 19,39 4,26 24,24" />;
    case 4: return <><rect x="10" y="10" width="44" height="44" rx="10" /><rect x="20" y="20" width="24" height="24" rx="5" fill="rgba(255,255,255,.5)" /></>;
    case 5: return <polygon points="20,10 44,10 56,25 32,56 8,25" />;
    case 6: return <polygon points="32,6 56,22 50,50 32,58 14,50 8,22" />;
    case 7: return <polygon points="32,4 56,18 56,46 32,60 8,46 8,18" />;
    case 8: return <polygon points="22,8 42,8 56,32 42,56 22,56 8,32" />;
    case 9: return <polygon points="32,5 38,22 56,22 42,33 47,51 32,41 17,51 22,33 8,22 26,22" />;
    case 10: return <><path d="M10 46 L14 20 L24 32 L32 14 L40 32 L50 20 L54 46 Z" /><rect x="10" y="46" width="44" height="7" rx="2" /></>;
    case 11: return <><path d="M10 44 L10 22 L22 32 L32 12 L42 32 L54 22 L54 44 Z" /><rect x="10" y="44" width="44" height="8" rx="2" /><circle cx="32" cy="34" r="3" fill="rgba(255,255,255,.6)" /></>;
    default: return <><circle cx="32" cy="32" r="24" /><path d="M32 14 L36 28 L50 28 L39 36 L43 50 L32 42 L21 50 L25 36 L14 28 L28 28 Z" fill="rgba(255,255,255,.7)" /></>;
  }
}

export default function RankIcon({ level, unlocked, size = 56 }: Props) {
  const [c1, c2] = PALETTE[level] ?? ["#E4E8F0", "#94A3B8"];
  const gid = `rank-${level}`;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={c1} />
          <stop offset="1" stopColor={c2} />
        </linearGradient>
      </defs>
      <g
        fill={unlocked ? `url(#${gid})` : "#CBD3E1"}
        stroke={unlocked ? "rgba(11,27,58,0.25)" : "none"}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <Shape level={level} />
      </g>
    </svg>
  );
}

type Props = { name: string; unlocked: boolean };

const PALETTE: Record<string, [string, string]> = {
  Gold: ["#F6E3A1", "#C8A24A"],
  Platinum: ["#F1F5F9", "#8FA3BF"],
  Diamond: ["#BFF3FF", "#2B9ED6"],
  Elite: ["#E9D5FF", "#7C3AED"],
  Master: ["#FFD9B8", "#E8590C"],
  Legend: ["#BBF7D0", "#059669"],
};

function Shape({ name }: { name: string }) {
  switch (name) {
    case "Gold":
      return (
        <>
          <path d="M20 4h9l3 14h-9z" />
          <path d="M35 4h9l-3 14h-9z" />
          <circle cx="32" cy="40" r="18" />
        </>
      );
    case "Platinum":
      return (
        <>
          <polygon points="32,6 55,19 55,45 32,58 9,45 9,19" />
          <polygon points="32,18 45,25.5 45,40.5 32,48 19,40.5 19,25.5" fill="rgba(255,255,255,0.55)" />
        </>
      );
    case "Diamond":
      return (
        <>
          <polygon points="20,10 44,10 56,25 32,56 8,25" />
          <path d="M8 25h48" stroke="rgba(255,255,255,0.6)" strokeWidth="2" fill="none" />
          <path d="M26 10l-4 15 10 31 10-31-4-15" fill="rgba(255,255,255,0.25)" />
        </>
      );
    case "Elite":
      return (
        <>
          <path d="M8 46 12 18l12 14 8-18 8 18 12-14 4 28z" />
          <rect x="8" y="46" width="48" height="8" rx="2" />
          <circle cx="12" cy="16" r="3" />
          <circle cx="32" cy="10" r="3" />
          <circle cx="52" cy="16" r="3" />
        </>
      );
    case "Master":
      return (
        <>
          <path d="M18 10h28v16c0 11-6 18-14 18s-14-7-14-18z" />
          <path d="M18 16H10c0 9 3 13 9 14" fill="none" stroke="currentColor" strokeWidth="3" />
          <path d="M46 16h8c0 9-3 13-9 14" fill="none" stroke="currentColor" strokeWidth="3" />
          <rect x="28" y="44" width="8" height="8" />
          <rect x="20" y="52" width="24" height="6" rx="2" />
        </>
      );
    case "Legend":
      return (
        <polygon points="32,5 38.5,23.1 57.7,23.7 42.5,35.4 47.9,53.8 32,43 16.1,53.8 21.5,35.4 6.3,23.7 25.5,23.1" />
      );
    default:
      return <circle cx="32" cy="32" r="24" />;
  }
}

export default function TierIcon({ name, unlocked }: Props) {
  const [c1, c2] = PALETTE[name] ?? ["#E4E8F0", "#94A3B8"];
  const gid = `tier-${name}`;

  return (
    <svg width="34" height="34" viewBox="0 0 64 64" aria-hidden="true">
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
        color={unlocked ? "#0B1B3A" : "#CBD3E1"}
      >
        <Shape name={name} />
      </g>
    </svg>
  );
}

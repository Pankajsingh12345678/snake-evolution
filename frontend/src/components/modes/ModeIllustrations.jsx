'use client';

export function InfinityModeIllustration() {
  return (
    <svg viewBox="0 0 180 140" className="h-32 w-40 sm:h-36 sm:w-44" fill="none">
      {/* Coiled golden snake body */}
      <path
        d="M50 112C28 102 22 72 34 48C46 24 78 18 104 28C124 36 132 58 124 78"
        stroke="#78350f"
        strokeWidth="26"
        strokeLinecap="round"
      />
      <path
        d="M50 112C28 102 22 72 34 48C46 24 78 18 104 28C124 36 132 58 124 78"
        stroke="#fbbf24"
        strokeWidth="21"
        strokeLinecap="round"
      />
      {/* Smiling snake head */}
      <circle cx="122" cy="40" r="20" fill="#fde047" stroke="#78350f" strokeWidth="3" />
      <circle cx="114" cy="34" r="5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
      <circle cx="115" cy="34" r="2.2" fill="#0f172a" />
      <circle cx="127" cy="34" r="5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
      <circle cx="128" cy="34" r="2.2" fill="#0f172a" />
      <path d="M114 45C118 50 126 50 130 45" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" />

      {/* Silver stopwatch with Infinity symbol */}
      <rect x="74" y="42" width="12" height="8" rx="2" fill="#94a3b8" stroke="#1e293b" strokeWidth="2.5" />
      <circle cx="80" cy="78" r="28" fill="#cbd5e1" stroke="#1e293b" strokeWidth="3.5" />
      <circle cx="80" cy="78" r="22" fill="#f8fafc" stroke="#64748b" strokeWidth="2" />
      <path
        d="M68 78C68 72 75 72 80 78C85 84 92 84 92 78C92 72 85 72 80 78C75 84 68 84 68 78Z"
        stroke="#1e293b"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BattleRoyaleIllustration() {
  return (
    <svg viewBox="0 0 180 140" className="h-32 w-40 sm:h-36 sm:w-44" fill="none">
      {/* Ground mound */}
      <ellipse cx="90" cy="116" rx="52" ry="14" fill="#78350f" stroke="#451a03" strokeWidth="3" />
      <ellipse cx="90" cy="112" rx="44" ry="10" fill="#92400e" />

      {/* Royal purple snake */}
      <path
        d="M90 112C88 94 74 84 82 68C88 56 96 52 94 42"
        stroke="#3b0764"
        strokeWidth="30"
        strokeLinecap="round"
      />
      <path
        d="M90 112C88 94 74 84 82 68C88 56 96 52 94 42"
        stroke="#a855f7"
        strokeWidth="24"
        strokeLinecap="round"
      />
      {/* Head */}
      <circle cx="92" cy="44" r="19" fill="#c084fc" stroke="#3b0764" strokeWidth="3" />
      <circle cx="85" cy="41" r="4.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
      <circle cx="86" cy="41" r="2" fill="#0f172a" />
      <circle cx="99" cy="41" r="4.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
      <circle cx="100" cy="41" r="2" fill="#0f172a" />
      <path d="M84 50C88 54 96 54 100 50" stroke="#3b0764" strokeWidth="2.5" strokeLinecap="round" />

      {/* Golden Crown */}
      <path
        d="M72 28L76 12L86 21L92 9L98 21L108 12L112 28H72Z"
        fill="#fbbf24"
        stroke="#78350f"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <circle cx="92" cy="22" r="2.5" fill="#ef4444" />
    </svg>
  );
}

export function ArenaModeIllustration() {
  return (
    <svg viewBox="0 0 180 140" className="h-32 w-40 sm:h-36 sm:w-44" fill="none">
      {/* Arena floor */}
      <ellipse cx="90" cy="116" rx="58" ry="12" fill="#b45309" opacity="0.55" />

      {/* Left Orange Snake with Helmet */}
      <path d="M56 112C50 96 52 78 58 64" stroke="#7c2d12" strokeWidth="28" strokeLinecap="round" />
      <path d="M56 112C50 96 52 78 58 64" stroke="#f97316" strokeWidth="22" strokeLinecap="round" />
      <circle cx="62" cy="54" r="18" fill="#fb923c" stroke="#7c2d12" strokeWidth="3" />
      {/* Silver helmet */}
      <path d="M43 52C43 38 52 30 63 30C74 30 81 38 81 52H43Z" fill="#cbd5e1" stroke="#1e293b" strokeWidth="2.8" />
      <rect x="59" y="26" width="6" height="24" rx="2" fill="#94a3b8" stroke="#1e293b" strokeWidth="2" />
      {/* Fierce eyes */}
      <circle cx="68" cy="55" r="4.2" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
      <circle cx="69.5" cy="55" r="2" fill="#0f172a" />

      {/* Right Blue Snake with Helmet */}
      <path d="M124 112C130 96 128 78 122 64" stroke="#1e3a8a" strokeWidth="28" strokeLinecap="round" />
      <path d="M124 112C130 96 128 78 122 64" stroke="#38bdf8" strokeWidth="22" strokeLinecap="round" />
      <circle cx="118" cy="54" r="18" fill="#60a5fa" stroke="#1e3a8a" strokeWidth="3" />
      {/* Silver helmet */}
      <path d="M99 52C99 38 106 30 117 30C128 30 137 38 137 52H99Z" fill="#cbd5e1" stroke="#1e293b" strokeWidth="2.8" />
      <rect x="115" y="26" width="6" height="24" rx="2" fill="#94a3b8" stroke="#1e293b" strokeWidth="2" />
      {/* Fierce eyes */}
      <circle cx="112" cy="55" r="4.2" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
      <circle cx="110.5" cy="55" r="2" fill="#0f172a" />
    </svg>
  );
}

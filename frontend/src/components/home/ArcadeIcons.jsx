'use client';

export function GiftBoxIcon({ className = 'h-11 w-11' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none">
      <rect x="10" y="26" width="44" height="30" rx="6" fill="#ec4899" stroke="#831843" strokeWidth="2.5" />
      <rect x="7" y="18" width="50" height="11" rx="4" fill="#f472b6" stroke="#831843" strokeWidth="2.5" />
      <rect x="27" y="18" width="10" height="38" fill="#fbbf24" stroke="#92400e" strokeWidth="2" />
      <path d="M32 18C26 9 16 10 18 17C19 20 26 20 32 18Z" fill="#fde047" stroke="#92400e" strokeWidth="2" />
      <path d="M32 18C38 9 48 10 46 17C45 20 38 20 32 18Z" fill="#fbbf24" stroke="#92400e" strokeWidth="2" />
      <circle cx="32" cy="18" r="4" fill="#f59e0b" stroke="#92400e" strokeWidth="2" />
    </svg>
  );
}

export function FreeCoinsIcon({ className = 'h-11 w-11' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none">
      <ellipse cx="40" cy="46" rx="14" ry="6" fill="#d97706" stroke="#78350f" strokeWidth="2" />
      <ellipse cx="40" cy="40" rx="14" ry="6" fill="#fbbf24" stroke="#78350f" strokeWidth="2" />
      <ellipse cx="40" cy="34" rx="14" ry="6" fill="#fde047" stroke="#78350f" strokeWidth="2" />
      <ellipse cx="22" cy="48" rx="13" ry="5.5" fill="#d97706" stroke="#78350f" strokeWidth="2" />
      <ellipse cx="22" cy="42" rx="13" ry="5.5" fill="#fbbf24" stroke="#78350f" strokeWidth="2" />
      <circle cx="24" cy="24" r="12" fill="#fde047" stroke="#92400e" strokeWidth="2.5" />
      <circle cx="24" cy="24" r="8" fill="#f59e0b" />
      <path d="M24 18V30M20 21.5H27C28.5 21.5 28.5 24 27 24H21C19.5 24 19.5 26.5 21 26.5H28" stroke="#fef3c7" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function LuckyWheelIcon({ className = 'h-11 w-11' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none">
      <circle cx="32" cy="34" r="22" fill="#f59e0b" stroke="#78350f" strokeWidth="2.5" />
      <path d="M32 34L32 14A20 20 0 0 1 49.3 24Z" fill="#ef4444" />
      <path d="M32 34L49.3 24A20 20 0 0 1 49.3 44Z" fill="#f97316" />
      <path d="M32 34L49.3 44A20 20 0 0 1 32 54Z" fill="#eab308" />
      <path d="M32 34L32 54A20 20 0 0 1 14.7 44Z" fill="#22c55e" />
      <path d="M32 34L14.7 44A20 20 0 0 1 14.7 24Z" fill="#38bdf8" />
      <path d="M32 34L14.7 24A20 20 0 0 1 32 14Z" fill="#a855f7" />
      <circle cx="32" cy="34" r="6" fill="#fef08a" stroke="#78350f" strokeWidth="2.5" />
      <path d="M32 6L26 16H38L32 6Z" fill="#fde047" stroke="#78350f" strokeWidth="2" />
    </svg>
  );
}

export function ShopIcon({ className = 'h-11 w-11' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none">
      <rect x="12" y="28" width="40" height="26" rx="4" fill="#e2e8f0" stroke="#1e293b" strokeWidth="2.5" />
      <rect x="26" y="36" width="12" height="18" rx="2" fill="#38bdf8" stroke="#1e293b" strokeWidth="2" />
      <path d="M8 28L13 14H51L56 28H8Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="18" y="14" width="8" height="14" fill="#ffffff" />
      <rect x="34" y="14" width="8" height="14" fill="#ffffff" />
      <path d="M8 28C8 31.5 14 31.5 14 28C14 31.5 20 31.5 20 28C20 31.5 26 31.5 26 28C26 31.5 32 31.5 32 28C32 31.5 38 31.5 38 28C38 31.5 44 31.5 44 28C44 31.5 50 31.5 50 28C50 31.5 56 31.5 56 28" stroke="#7f1d1d" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function GoldCoinIcon({ className = 'h-8 w-8' }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none">
      <circle cx="24" cy="24" r="20" fill="#f59e0b" stroke="#78350f" strokeWidth="3" />
      <circle cx="24" cy="24" r="15" fill="#fde047" />
      <circle cx="19" cy="20" r="2.2" fill="#92400e" />
      <circle cx="29" cy="20" r="2.2" fill="#92400e" />
      <path d="M18 28C20 31 28 31 30 28" stroke="#92400e" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function SettingsGearIcon({ className = 'h-10 w-10' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none">
      <path
        d="M27 8H37L39 14.5C40.8 15.1 42.5 15.9 44.1 17L50.2 14.2L57.2 21.2L54.4 27.3C55.5 28.9 56.3 30.6 56.9 32.4L63.4 34.4V44.4L56.9 46.4C56.3 48.2 55.5 49.9 54.4 51.5L57.2 57.6L50.2 64.6L44.1 61.8C42.5 62.9 40.8 63.7 39 64.3L37 70.8H27L25 64.3C23.2 63.7 21.5 62.9 19.9 61.8L13.8 64.6L6.8 57.6L9.6 51.5C8.5 49.9 7.7 48.2 7.1 46.4L0.6 44.4V34.4L7.1 32.4C7.7 30.6 8.5 28.9 9.6 27.3L6.8 21.2L13.8 14.2L19.9 17C21.5 15.9 23.2 15.1 25 14.5L27 8Z"
        transform="translate(0 -7) scale(0.95)"
        fill="#fbbf24"
        stroke="#78350f"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="30.4" cy="30.8" r="10.5" fill="#1e3a8a" stroke="#78350f" strokeWidth="3" />
    </svg>
  );
}

export function BackgroundTileIcon({ className = 'h-11 w-11' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none">
      <path d="M32 10L54 21L32 32L10 21L32 10Z" fill="#a3e635" stroke="#365314" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M10 21L32 32V54L10 43V21Z" fill="#854d0e" stroke="#422006" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M54 21L32 32V54L54 43V21Z" fill="#713f12" stroke="#422006" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M10 21L32 32L54 21V27L32 38L10 27V21Z" fill="#65a30d" />
    </svg>
  );
}

export function TreasureChestIcon({ className = 'h-12 w-12' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none">
      <rect x="8" y="24" width="48" height="30" rx="6" fill="#94a3b8" stroke="#1e293b" strokeWidth="2.8" />
      <path d="M8 26C8 17 16 12 32 12C48 12 56 17 56 26H8Z" fill="#cbd5e1" stroke="#1e293b" strokeWidth="2.8" />
      <rect x="16" y="13" width="6" height="41" fill="#64748b" />
      <rect x="42" y="13" width="6" height="41" fill="#64748b" />
      <rect x="26" y="22" width="12" height="14" rx="3" fill="#e2e8f0" stroke="#1e293b" strokeWidth="2.5" />
      <circle cx="32" cy="28" r="2.5" fill="#1e293b" />
      <path d="M32 29V33" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

'use client';

import { usePlayerStore } from '@/store/usePlayerStore';
import { useGameStore } from '@/store/useGameStore';
import { MODALS } from '@/constants/gameConstants';
import { getSegmentHexColor, getSkinById } from '@/game/entities/snake/SnakeSkinRenderer';

export default function SnakePreviewCard() {
  const selectedSkinId = usePlayerStore((s) => s.selectedSkinId);
  const openModal = useGameStore((s) => s.openModal);

  const skin = getSkinById(selectedSkinId);

  // Create a smooth S-curve of 15 connected rounded snake segments
  // Rounded to 2 decimal places so SSR and client hydration match identically
  const segments = Array.from({ length: 15 }, (_, idx) => {
    const t = idx / 14;
    const x = Number((38 + t * 184).toFixed(2));
    const y = Number((44 + Math.sin(t * Math.PI * 2.1) * 9).toFixed(2));
    const isHead = idx === 14;
    return {
      idx,
      x,
      y,
      shadowY: Number((y + 6).toFixed(2)),
      highlightX: Number((x - 2).toFixed(2)),
      highlightY: Number((y - (isHead ? 6 : 5)).toFixed(2)),
    };
  });

  const head = segments[segments.length - 1];

  return (
    <div className="relative flex flex-col items-center">
      {/* Top indicators: cartoon hand on left, green '+' speech bubble on right */}
      <div className="pointer-events-none relative mb-1 flex w-64 sm:w-80 items-end justify-between px-2">
        <div className="-ml-4 translate-y-3 -rotate-12 text-3xl sm:text-4xl drop-shadow-[0_3px_0_rgba(0,0,0,0.45)]">
          <svg viewBox="0 0 48 48" className="h-10 w-10 sm:h-11 sm:w-11" fill="none">
            <path
              d="M14 22L28 34C31 36.5 36 35 37 31L39 22C40 18 36 15 32 17L26 11C23 8 18 11 20 15L14 14C10 13.5 9 19 14 22Z"
              fill="#f8fafc"
              stroke="#1e293b"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div className="mr-4 flex h-12 w-12 items-center justify-center rounded-full border-2 border-sky-200/80 bg-sky-200/45 shadow-md backdrop-blur-sm">
          <span className="text-2xl font-black text-[#4ade80] drop-shadow-[0_1.5px_0_#14532d]">
            +
          </span>
        </div>
      </div>

      {/* Horizontal rounded rectangular snake preview panel */}
      <button
        type="button"
        onClick={() => openModal(MODALS.CUSTOMIZATION)}
        className="group relative flex h-24 w-64 sm:h-28 sm:w-80 items-center justify-center rounded-2xl border-[3px] border-[#0a1d42] bg-gradient-to-b from-[#89cfff] via-[#66b8f7] to-[#4fa4eb] shadow-[0_8px_0_#0a2b66,0_14px_24px_rgba(0,0,0,0.3)] transition hover:scale-[1.02] active:translate-y-0.5"
      >
        <svg viewBox="0 0 260 88" className="h-full w-full">
          {/* Soft shadow under snake */}
          {segments.map((seg) => (
            <circle
              key={`shadow-${seg.idx}`}
              cx={seg.x}
              cy={seg.shadowY}
              r={seg.idx === segments.length - 1 ? 15 : 12.5}
              fill="rgba(10, 35, 85, 0.25)"
            />
          ))}

          {/* Connected body segments */}
          {segments.map((seg) => {
            const isHead = seg.idx === segments.length - 1;
            const fill = isHead
              ? skin.headColor || skin.primaryColor
              : getSegmentHexColor(skin, seg.idx);
            return (
              <g key={`seg-${seg.idx}`}>
                <circle
                  cx={seg.x}
                  cy={seg.y}
                  r={isHead ? 15 : 12.8}
                  fill={fill}
                  stroke={skin.shadowColor || '#5b0b0b'}
                  strokeWidth="1.6"
                />
                {/* Glossy top highlight */}
                <ellipse
                  cx={seg.highlightX}
                  cy={seg.highlightY}
                  rx={isHead ? 7 : 5.5}
                  ry={isHead ? 3.5 : 2.8}
                  fill={skin.highlightColor}
                  opacity="0.55"
                />
              </g>
            );
          })}

          {/* Expressive eyes & smile on head */}
          <circle cx={head.x + 2} cy={head.y - 6} r="4.6" fill={skin.eyeColor} stroke="#0f172a" strokeWidth="1.2" />
          <circle cx={head.x + 3.5} cy={head.y - 6} r="2.2" fill={skin.pupilColor} />
          <circle cx={head.x + 2} cy={head.y + 5} r="4.6" fill={skin.eyeColor} stroke="#0f172a" strokeWidth="1.2" />
          <circle cx={head.x + 3.5} cy={head.y + 5} r="2.2" fill={skin.pupilColor} />
          <path
            d={`M ${head.x + 8} ${head.y - 2} Q ${head.x + 12} ${head.y} ${head.x + 8} ${head.y + 3}`}
            stroke="#450a0a"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      </button>

      <button
        type="button"
        onClick={() => openModal(MODALS.CUSTOMIZATION)}
        className="mt-1.5 text-lg sm:text-xl font-black tracking-wide text-white transition hover:scale-105"
        style={{
          textShadow:
            '0 2px 0 #0a1d42, 0 -2px 0 #0a1d42, 2px 0 0 #0a1d42, -2px 0 0 #0a1d42, 0 4px 8px rgba(0,0,0,0.45)',
        }}
      >
        EDIT SNAKE
      </button>
    </div>
  );
}

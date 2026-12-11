'use client';

import { getSegmentHexColor } from '@/game/entities/snake/SnakeSkinRenderer';

export default function SnakePreview({ skin }) {
  const segments = Array.from({ length: 14 }, (_, idx) => {
    const t = idx / 13;
    const x = Number((34 + t * 192).toFixed(2));
    const y = Number((44 + Math.sin(t * Math.PI * 2.1) * 10).toFixed(2));
    return { idx, x, y };
  });
  const head = segments[segments.length - 1];

  return (
    <div className="flex h-28 w-full items-center justify-center rounded-2xl border-2 border-[#38bdf8]/40 bg-gradient-to-b from-[#1e3a8a]/80 to-[#0f172a]/90 p-2 shadow-inner">
      <svg viewBox="0 0 260 88" className="h-full w-full max-w-[280px]">
        {segments.map((seg) => (
          <circle
            key={`sh-${seg.idx}`}
            cx={seg.x}
            cy={Number((seg.y + 5).toFixed(2))}
            r={seg.idx === segments.length - 1 ? 15 : 12.5}
            fill="rgba(0,0,0,0.35)"
          />
        ))}
        {segments.map((seg) => {
          const isHead = seg.idx === segments.length - 1;
          const fill = isHead
            ? skin.headColor || skin.primaryColor
            : getSegmentHexColor(skin, seg.idx);
          return (
            <g key={`sg-${seg.idx}`}>
              <circle
                cx={seg.x}
                cy={seg.y}
                r={isHead ? 15 : 12.8}
                fill={fill}
                stroke={skin.shadowColor || '#0f172a'}
                strokeWidth="1.6"
              />
              <ellipse
                cx={Number((seg.x - 2).toFixed(2))}
                cy={Number((seg.y - (isHead ? 6 : 5)).toFixed(2))}
                rx={isHead ? 6.5 : 5}
                ry={isHead ? 3.2 : 2.5}
                fill={skin.highlightColor || '#ffffff'}
                opacity="0.55"
              />
            </g>
          );
        })}
        <circle cx={head.x + 2} cy={head.y - 6} r="4.5" fill={skin.eyeColor || '#ffffff'} stroke="#0f172a" strokeWidth="1.2" />
        <circle cx={head.x + 3.5} cy={head.y - 6} r="2.2" fill={skin.pupilColor || '#0f172a'} />
        <circle cx={head.x + 2} cy={head.y + 5} r="4.5" fill={skin.eyeColor || '#ffffff'} stroke="#0f172a" strokeWidth="1.2" />
        <circle cx={head.x + 3.5} cy={head.y + 5} r="2.2" fill={skin.pupilColor || '#0f172a'} />
      </svg>
    </div>
  );
}

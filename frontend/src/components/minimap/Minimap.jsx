'use client';

import { useHudStore } from '@/store/useHudStore';

export default function Minimap() {
  const minimap = useHudStore((s) => s.minimap);
  const activePlayers = useHudStore((s) => s.activePlayers);

  const w = minimap.worldWidth || 3200;
  const h = minimap.worldHeight || 3200;

  return (
    <div className="flex flex-col items-start">
      <div className="relative h-24 w-24 sm:h-28 sm:w-28 overflow-hidden rounded-lg border-2 border-slate-500/50 bg-[#121429]/85 shadow-lg backdrop-blur-sm">
        {/* Food dots */}
        {minimap.foods.map((f, idx) => (
          <span
            key={idx}
            className="absolute h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/75"
            style={{
              left: `${(f.x / w) * 100}%`,
              top: `${(f.y / h) * 100}%`,
            }}
          />
        ))}

        {/* AI snake dots */}
        {minimap.ais.map((ai, idx) => (
          <span
            key={`ai-${idx}`}
            className="absolute h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              left: `${(ai.x / w) * 100}%`,
              top: `${(ai.y / h) * 100}%`,
              backgroundColor: ai.color,
            }}
          />
        ))}

        {/* Player dot */}
        <span
          className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white"
          style={{
            left: `${(minimap.player.x / w) * 100}%`,
            top: `${(minimap.player.y / h) * 100}%`,
            backgroundColor: minimap.player.color || '#4ade80',
            boxShadow: `0 0 6px ${minimap.player.color || '#4ade80'}`,
          }}
        />
      </div>

      <span className="mt-1 text-[10px] sm:text-[11px] font-bold text-slate-200 drop-shadow">
        Active snakes: {activePlayers}
      </span>
    </div>
  );
}

'use client';

import { useHudStore } from '@/store/useHudStore';
import { Crown, Trophy } from 'lucide-react';

export default function Leaderboard() {
  const leaderboard = useHudStore((s) => s.leaderboard);
  const playerRank = useHudStore((s) => s.rank);
  const playerScore = useHudStore((s) => s.score);

  const playerInTop = leaderboard.some((entry) => entry.isPlayer);

  return (
    <div className="w-44 sm:w-56 rounded-xl bg-[#10132a]/70 p-2 sm:p-2.5 text-white shadow-lg backdrop-blur-sm">
      <div className="mb-1 flex items-center justify-center gap-1.5 text-xs sm:text-sm font-black tracking-wide text-amber-300">
        <Trophy className="h-3.5 w-3.5 text-amber-400" />
        <span>Leaderboard</span>
      </div>

      <div className="space-y-0.5 text-[11px] sm:text-xs">
        {leaderboard.map((entry) => (
          <div
            key={entry.id}
            className={`flex items-center justify-between rounded px-1.5 py-0.5 ${
              entry.isPlayer
                ? 'bg-emerald-500/35 font-black text-emerald-200'
                : 'font-semibold text-slate-200'
            }`}
          >
            <div className="flex items-center gap-1 truncate">
              {entry.rank <= 3 ? (
                <Crown
                  className={`h-3 w-3 shrink-0 ${
                    entry.rank === 1
                      ? 'text-amber-400'
                      : entry.rank === 2
                        ? 'text-slate-300'
                        : 'text-amber-700'
                  }`}
                />
              ) : (
                <span className="w-3 text-center text-[10px] text-slate-400">{entry.rank}</span>
              )}
              <span
                className="h-2 w-2 shrink-0 rounded-full border border-white/40"
                style={{ backgroundColor: entry.color || '#ef2323' }}
              />
              <span className="truncate">{entry.name}</span>
            </div>
            <span className="ml-2 font-mono font-bold">{entry.score}</span>
          </div>
        ))}

        {!playerInTop && (
          <div className="mt-1 flex items-center justify-between rounded border-t border-slate-700/70 bg-emerald-500/30 px-1.5 py-0.5 font-black text-emerald-200">
            <span className="truncate">▶ {playerRank} Player 1</span>
            <span className="ml-2 font-mono">{playerScore}</span>
          </div>
        )}
      </div>
    </div>
  );
}

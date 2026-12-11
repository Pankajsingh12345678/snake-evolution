'use client';

import { GoldCoinIcon } from '@/components/home/ArcadeIcons';
import { Check, Lock } from 'lucide-react';

export default function SkinCard({
  skin,
  isUnlocked,
  isEquipped,
  isPreviewed,
  canAfford,
  onPreview,
  onSelect,
  onUnlock,
}) {
  return (
    <div
      onClick={() => onPreview(skin.id)}
      className={`cursor-pointer rounded-2xl border-2 p-3 transition ${
        isEquipped
          ? 'border-emerald-400 bg-emerald-950/40 shadow-[0_0_16px_rgba(52,211,153,0.3)]'
          : isPreviewed
            ? 'border-amber-400 bg-sky-900/60'
            : 'border-slate-700 bg-slate-900/70 hover:border-sky-400'
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          {(skin.bodyColors || [skin.primaryColor]).slice(0, 4).map((c, idx) => (
            <span
              key={idx}
              className="h-4 w-4 rounded-full border border-white/40"
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
        {!isUnlocked && <Lock className="h-4 w-4 text-slate-400" />}
        {isEquipped && <Check className="h-4 w-4 text-emerald-400" />}
      </div>

      <div className="mt-2 truncate text-xs font-extrabold text-white">{skin.name}</div>
      <div className="text-[10px] font-semibold text-sky-300 capitalize">{skin.pattern}</div>

      <div className="mt-2.5">
        {isEquipped ? (
          <div className="rounded-lg bg-emerald-500/25 py-1 text-center text-[11px] font-black text-emerald-300">
            EQUIPPED
          </div>
        ) : isUnlocked ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(skin.id);
            }}
            className="w-full rounded-lg border border-sky-400/50 bg-sky-600 py-1 text-[11px] font-black text-white hover:bg-sky-500"
          >
            SELECT
          </button>
        ) : (
          <button
            type="button"
            disabled={!canAfford}
            onClick={(e) => {
              e.stopPropagation();
              onUnlock(skin.id, skin.price);
            }}
            className={`flex w-full items-center justify-center gap-1 rounded-lg py-1 text-[11px] font-black ${
              canAfford
                ? 'border border-[#92400e] bg-gradient-to-b from-[#fde047] to-[#f59e0b] text-[#78350f]'
                : 'bg-slate-800 text-slate-400 cursor-not-allowed'
            }`}
          >
            <GoldCoinIcon className="h-3.5 w-3.5" />
            <span>{skin.price}</span>
          </button>
        )}
      </div>
    </div>
  );
}

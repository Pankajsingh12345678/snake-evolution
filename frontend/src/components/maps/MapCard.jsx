'use client';

import { GoldCoinIcon } from '@/components/home/ArcadeIcons';
import MapPreview from './MapPreview';
import { Check, Lock } from 'lucide-react';

export default function MapCard({
  map,
  isUnlocked,
  isSelected,
  canAfford,
  onSelect,
  onUnlock,
}) {
  return (
    <div
      className={`flex flex-col justify-between rounded-2xl border-2 p-3 transition ${
        isSelected
          ? 'border-emerald-400 bg-emerald-950/40 shadow-[0_0_16px_rgba(52,211,153,0.3)]'
          : 'border-slate-700 bg-slate-900/75 hover:border-sky-400'
      }`}
    >
      <div>
        {/* Genuine Environment Preview */}
        <div className="relative h-24 w-full overflow-hidden rounded-xl border border-white/15">
          <MapPreview map={map} />

          {!isUnlocked && (
            <div className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-slate-950/75 text-slate-300">
              <Lock className="h-3.5 w-3.5" />
            </div>
          )}
          {isSelected && (
            <div className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 text-white">
              <Check className="h-4 w-4 stroke-[3]" />
            </div>
          )}
        </div>

        <h3 className="mt-2.5 text-sm font-black text-white">{map.name}</h3>
        <p className="mt-0.5 text-[11px] font-medium leading-snug text-slate-300">
          {map.description}
        </p>
      </div>

      <div className="mt-3">
        {isSelected ? (
          <div className="rounded-xl bg-emerald-500/25 py-1.5 text-center text-xs font-black text-emerald-300">
            SELECTED
          </div>
        ) : isUnlocked ? (
          <button
            type="button"
            onClick={() => onSelect(map.id)}
            className="w-full rounded-xl border border-sky-400/50 bg-sky-600 py-1.5 text-xs font-black text-white hover:bg-sky-500"
          >
            SELECT MAP
          </button>
        ) : (
          <button
            type="button"
            disabled={!canAfford}
            onClick={() => onUnlock(map.id, map.price)}
            className={`flex w-full items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-black ${
              canAfford
                ? 'border border-[#92400e] bg-gradient-to-b from-[#fde047] to-[#f59e0b] text-[#78350f]'
                : 'bg-slate-800 text-slate-400 cursor-not-allowed'
            }`}
          >
            <GoldCoinIcon className="h-4 w-4" />
            <span>UNLOCK ({map.price})</span>
          </button>
        )}
      </div>
    </div>
  );
}

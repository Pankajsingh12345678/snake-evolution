'use client';

import { useGameStore } from '@/store/useGameStore';
import { usePlayerStore } from '@/store/usePlayerStore';
import { MODALS } from '@/constants/gameConstants';
import { ARENA_MAPS } from '@/data/maps';
import { GoldCoinIcon } from '@/components/home/ArcadeIcons';
import MapCard from './MapCard';
import { X } from 'lucide-react';

export default function MapSelection() {
  const activeModal = useGameStore((s) => s.activeModal);
  const closeModal = useGameStore((s) => s.closeModal);

  const coins = usePlayerStore((s) => s.coins);
  const selectedMapId = usePlayerStore((s) => s.selectedMapId);
  const unlockedMaps = usePlayerStore((s) => s.unlockedMaps);
  const selectMap = usePlayerStore((s) => s.selectMap);
  const unlockMap = usePlayerStore((s) => s.unlockMap);

  if (activeModal !== MODALS.BACKGROUND) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#030b24]/80 p-3 sm:p-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Arena Maps"
    >
      <div className="relative flex max-h-[90vh] w-full max-w-3xl flex-col rounded-3xl border-[3px] border-[#38bdf8]/70 bg-gradient-to-b from-[#1e3a8a] to-[#0f172a] p-5 sm:p-6 text-white shadow-2xl">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-wide">ARENA MAPS</h2>
            <p className="text-xs font-semibold text-sky-200">
              Choose or unlock your arena environment
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-full border border-slate-600 bg-slate-900/80 px-3 py-1">
              <GoldCoinIcon className="h-5 w-5" />
              <span className="text-sm font-black">{coins.toLocaleString()}</span>
            </div>

            <button
              type="button"
              aria-label="Close Maps"
              onClick={closeModal}
              className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#92400e] bg-gradient-to-b from-[#fde047] to-[#f59e0b] text-[#78350f] shadow-[0_3px_0_#92400e]"
            >
              <X className="h-5 w-5 stroke-[3]" />
            </button>
          </div>
        </div>

        <div className="mt-4 grid flex-1 grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2 md:grid-cols-3">
          {ARENA_MAPS.map((map) => (
            <MapCard
              key={map.id}
              map={map}
              isUnlocked={unlockedMaps.includes(map.id)}
              isSelected={selectedMapId === map.id}
              canAfford={coins >= map.price}
              onSelect={(id) => selectMap(id)}
              onUnlock={(id, price) => unlockMap(id, price)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

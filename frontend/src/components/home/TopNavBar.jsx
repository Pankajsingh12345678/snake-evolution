'use client';

import { usePlayerStore } from '@/store/usePlayerStore';
import { useGameStore } from '@/store/useGameStore';
import { MODALS } from '@/constants/gameConstants';
import { GiftBoxIcon, GoldCoinIcon, SettingsGearIcon } from './ArcadeIcons';
import { Plus } from 'lucide-react';

export default function TopNavBar() {
  const level = usePlayerStore((s) => s.level);
  const xp = usePlayerStore((s) => s.xp);
  const requiredXp = usePlayerStore((s) => s.requiredXp);
  const coins = usePlayerStore((s) => s.coins);
  const giftAvailable = usePlayerStore((s) => s.giftAvailable);
  const claimGift = usePlayerStore((s) => s.claimGift);
  const openModal = useGameStore((s) => s.openModal);

  const xpPercent = Math.min(100, Math.round((xp / requiredXp) * 100));

  return (
    <header className="flex w-full items-start justify-between gap-2">
      {/* Top-Left: Gift + Claim */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => openModal(MODALS.GIFT)}
          className="group flex flex-col items-center rounded-2xl border-2 border-[#081a40] bg-[#0e2d66]/95 px-3 py-1.5 shadow-[0_5px_0_#071533] transition hover:brightness-110 active:translate-y-0.5"
        >
          <GiftBoxIcon className="h-9 w-9 sm:h-11 sm:w-11 transition-transform group-hover:scale-105" />
          <span className="text-[11px] font-extrabold tracking-wide text-white drop-shadow">
            Gift
          </span>
        </button>

        <button
          type="button"
          onClick={claimGift}
          disabled={!giftAvailable}
          className={`rounded-full border-2 px-3 py-1 text-xs font-extrabold shadow-[0_3px_0_rgba(0,0,0,0.35)] transition active:translate-y-0.5 ${
            giftAvailable
              ? 'border-[#14532d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] text-white hover:brightness-110'
              : 'border-slate-700 bg-slate-600/80 text-slate-300 cursor-default'
          }`}
        >
          {giftAvailable ? 'Claim' : 'Claimed'}
        </button>
      </div>

      {/* Top-Center: Level Hex + XP Progress Bar */}
      <div className="flex items-center pt-1">
        <div className="relative flex items-center">
          <div className="relative z-10 flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#92400e] bg-gradient-to-b from-[#fde047] via-[#f59e0b] to-[#d97706] text-lg font-black text-white shadow-[0_3px_0_#78350f]">
            <span className="drop-shadow-[0_1.5px_0_#78350f]">{level}</span>
          </div>
          <div className="-ml-3 flex h-7 w-28 sm:w-36 items-center overflow-hidden rounded-r-full border-2 border-[#1e1b4b] bg-[#3b1f5e] p-0.5 shadow-inner">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#fbbf24] to-[#f97316] transition-all duration-300"
              style={{ width: `${xpPercent}%` }}
            />
            <span className="pointer-events-none absolute inset-0 left-7 flex items-center justify-center text-[11px] font-extrabold text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.9)]">
              {xp}/{requiredXp}
            </span>
          </div>
        </div>
      </div>

      {/* Top-Right: Coin Pill + Settings */}
      <div className="flex items-start gap-2 sm:gap-3">
        <div className="mt-1 flex items-center gap-2 rounded-full border-2 border-[#1e1b4b] bg-[#2a1f4d]/95 py-0.5 pl-1 pr-1 shadow-[0_4px_0_rgba(0,0,0,0.3)]">
          <GoldCoinIcon className="h-7 w-7 sm:h-8 sm:w-8" />
          <span className="min-w-[2.2rem] text-center text-sm sm:text-base font-black text-white">
            {coins.toLocaleString()}
          </span>
          <button
            type="button"
            aria-label="Add Coins"
            onClick={() => openModal(MODALS.FREE_COINS)}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#92400e] bg-gradient-to-b from-[#fde047] to-[#f59e0b] text-[#78350f] shadow-[0_2px_0_#92400e] transition hover:brightness-110 active:translate-y-0.5"
          >
            <Plus className="h-4 w-4 stroke-[3]" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => openModal(MODALS.SETTINGS)}
          className="group flex flex-col items-center transition hover:brightness-110 active:translate-y-0.5"
        >
          <SettingsGearIcon className="h-9 w-9 sm:h-10 sm:w-10 transition-transform group-hover:rotate-45" />
          <span className="text-[11px] font-extrabold text-white drop-shadow-[0_1.5px_0_rgba(0,0,0,0.7)]">
            Settings
          </span>
        </button>
      </div>
    </header>
  );
}

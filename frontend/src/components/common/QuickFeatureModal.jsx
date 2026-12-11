'use client';

import { useGameStore } from '@/store/useGameStore';
import { usePlayerStore } from '@/store/usePlayerStore';
import { MODALS } from '@/constants/gameConstants';
import { ARENA_BACKGROUNDS, INITIAL_SKINS } from '@/data/skins';
import { X } from 'lucide-react';

const MODAL_TITLES = {
  [MODALS.CUSTOMIZATION]: 'EDIT SNAKE',
  [MODALS.BACKGROUND]: 'ARENA BACKGROUND',
  [MODALS.SHOP]: 'SKIN SHOP',
  [MODALS.GIFT]: 'DAILY GIFT',
  [MODALS.FREE_COINS]: 'FREE COINS',
  [MODALS.LUCKY_WHEEL]: 'LUCKY WHEEL',
  [MODALS.SETTINGS]: 'SETTINGS',
};

export default function QuickFeatureModal() {
  const activeModal = useGameStore((s) => s.activeModal);
  const closeModal = useGameStore((s) => s.closeModal);
  const selectedSkinId = usePlayerStore((s) => s.selectedSkinId);
  const selectSkin = usePlayerStore((s) => s.selectSkin);
  const selectedBackgroundId = usePlayerStore((s) => s.selectedBackgroundId);
  const selectBackground = usePlayerStore((s) => s.selectBackground);
  const giftAvailable = usePlayerStore((s) => s.giftAvailable);
  const claimGift = usePlayerStore((s) => s.claimGift);
  const addCoins = usePlayerStore((s) => s.addCoins);

  if (
    !activeModal ||
    activeModal === MODALS.GAME_MODES ||
    activeModal === MODALS.PLAY_WITH_FRIENDS ||
    activeModal === MODALS.CUSTOMIZATION ||
    activeModal === MODALS.SHOP ||
    activeModal === MODALS.BACKGROUND
  ) {
    return null;
  }

  const title = MODAL_TITLES[activeModal] || 'FEATURE';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#030b24]/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="relative w-full max-w-md rounded-3xl border-[3px] border-[#38bdf8]/70 bg-gradient-to-b from-[#1e3a8a] to-[#0f172a] p-6 text-white shadow-[0_16px_40px_rgba(0,0,0,0.55)]">
        <button
          type="button"
          aria-label="Close"
          onClick={closeModal}
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#92400e] bg-gradient-to-b from-[#fde047] to-[#f59e0b] text-[#78350f] shadow-[0_3px_0_#92400e]"
        >
          <X className="h-5 w-5 stroke-[3]" />
        </button>

        <h3 className="text-2xl font-black tracking-wide text-white">{title}</h3>

        {activeModal === MODALS.CUSTOMIZATION && (
          <div className="mt-4 space-y-3">
            <p className="text-xs font-semibold text-sky-200">
              Select a snake color style for your preview (full customization arrives in Milestone 4):
            </p>
            <div className="grid grid-cols-3 gap-2">
              {INITIAL_SKINS.map((skin) => (
                <button
                  key={skin.id}
                  type="button"
                  onClick={() => selectSkin(skin.id)}
                  className={`flex flex-col items-center rounded-2xl border-2 p-3 transition ${
                    selectedSkinId === skin.id
                      ? 'border-amber-400 bg-sky-900/70'
                      : 'border-slate-700 bg-slate-900/60 hover:border-sky-400'
                  }`}
                >
                  <span
                    className="h-8 w-8 rounded-full border-2 border-white/60"
                    style={{ backgroundColor: skin.primaryColor }}
                  />
                  <span className="mt-1.5 text-xs font-bold">{skin.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeModal === MODALS.BACKGROUND && (
          <div className="mt-4 space-y-3">
            <p className="text-xs font-semibold text-sky-200">
              Choose your arena floor theme:
            </p>
            <div className="grid grid-cols-2 gap-3">
              {ARENA_BACKGROUNDS.map((bg) => (
                <button
                  key={bg.id}
                  type="button"
                  onClick={() => selectBackground(bg.id)}
                  className={`rounded-2xl border-2 p-3 text-left transition ${
                    selectedBackgroundId === bg.id
                      ? 'border-amber-400 bg-sky-900/70'
                      : 'border-slate-700 bg-slate-900/60 hover:border-sky-400'
                  }`}
                >
                  <div
                    className="h-10 w-full rounded-lg border border-white/20"
                    style={{ backgroundColor: bg.floorColor }}
                  />
                  <div className="mt-2 text-xs font-extrabold">{bg.name}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeModal === MODALS.GIFT && (
          <div className="mt-4 space-y-4">
            <p className="text-sm text-sky-100">
              {giftAvailable
                ? 'Your daily welcome gift of 100 coins is ready to claim!'
                : 'You already claimed your gift!'}
            </p>
            <button
              type="button"
              onClick={() => {
                claimGift();
                closeModal();
              }}
              disabled={!giftAvailable}
              className="w-full rounded-xl border-2 border-[#14532d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] py-2.5 text-sm font-black text-white shadow-[0_4px_0_#14532d] disabled:opacity-50"
            >
              {giftAvailable ? 'CLAIM +100 COINS' : 'CLAIMED'}
            </button>
          </div>
        )}

        {activeModal === MODALS.FREE_COINS && (
          <div className="mt-4 space-y-4">
            <p className="text-sm text-sky-100">
              Simulated coin reward for Milestone 1 testing. Full reward cooldowns arrive in Milestone 4.
            </p>
            <button
              type="button"
              onClick={() => {
                addCoins(50);
                closeModal();
              }}
              className="w-full rounded-xl border-2 border-[#92400e] bg-gradient-to-b from-[#fde047] to-[#f59e0b] py-2.5 text-sm font-black text-[#78350f] shadow-[0_4px_0_#92400e]"
            >
              COLLECT +50 COINS
            </button>
          </div>
        )}

        {(activeModal === MODALS.SHOP ||
          activeModal === MODALS.LUCKY_WHEEL ||
          activeModal === MODALS.SETTINGS) && (
          <div className="mt-4 space-y-3">
            <p className="text-sm text-sky-100">
              {title} UI is wired and ready. Full {title.toLowerCase()} mechanics will be implemented in Milestone 4 &amp; Milestone 5.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

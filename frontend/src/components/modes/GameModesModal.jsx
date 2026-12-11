'use client';

import { useGameStore } from '@/store/useGameStore';
import { GAME_MODES, MODALS } from '@/constants/gameConstants';
import { GAME_MODE_CARDS } from '@/data/gameModes';
import {
  ArenaModeIllustration,
  BattleRoyaleIllustration,
  InfinityModeIllustration,
} from './ModeIllustrations';
import { X } from 'lucide-react';

const ILLUSTRATION_BY_MODE = {
  [GAME_MODES.INFINITY]: InfinityModeIllustration,
  [GAME_MODES.BATTLE_ROYALE]: BattleRoyaleIllustration,
  [GAME_MODES.ARENA]: ArenaModeIllustration,
};

export default function GameModesModal() {
  const activeModal = useGameStore((s) => s.activeModal);
  const closeModal = useGameStore((s) => s.closeModal);
  const startMode = useGameStore((s) => s.startMode);
  const statusBanner = useGameStore((s) => s.statusBanner);
  const setStatusBanner = useGameStore((s) => s.setStatusBanner);

  if (activeModal !== MODALS.GAME_MODES) return null;

  const handleModePlay = (card) => {
    if (!card.playable) {
      setStatusBanner(`${card.title} mode is coming soon! Select Arena to launch the playable arena.`);
      return;
    }
    startMode(card.id);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-y-auto bg-[#030b24]/78 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Game Modes"
    >
      {/* Prominent Upper-Right Close Button */}
      <button
        type="button"
        aria-label="Close Game Modes"
        onClick={closeModal}
        className="fixed right-4 top-4 sm:right-6 sm:top-6 flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#92400e] bg-gradient-to-b from-[#fde047] to-[#f59e0b] text-[#78350f] shadow-[0_5px_0_#92400e] transition hover:brightness-110 active:translate-y-0.5"
      >
        <X className="h-7 w-7 stroke-[3.5]" />
      </button>

      {/* Modal Title */}
      <h2
        className="mb-5 sm:mb-7 text-center text-3xl sm:text-5xl font-black tracking-wide text-white"
        style={{
          textShadow: '0 3px 0 #0a1d42, 0 0 22px rgba(96, 165, 250, 0.75)',
        }}
      >
        GAME MODES
      </h2>

      {statusBanner && (
        <div className="mb-4 rounded-xl border border-amber-300/60 bg-amber-500/20 px-4 py-2 text-center text-xs sm:text-sm font-bold text-amber-200">
          {statusBanner}
        </div>
      )}

      {/* Three Mode Cards */}
      <div className="flex w-full max-w-4xl flex-col items-center justify-center gap-5 md:flex-row md:items-stretch md:gap-6">
        {GAME_MODE_CARDS.map((card) => {
          const Illustration = ILLUSTRATION_BY_MODE[card.id];
          return (
            <div
              key={card.id}
              className={`relative flex w-full max-w-[270px] flex-col items-center justify-between rounded-3xl border-[3px] bg-gradient-to-b p-4 sm:p-5 text-center transition-transform hover:-translate-y-1 ${card.gradientClass} ${card.borderClass} ${card.glowClass}`}
            >
              {/* Glossy top sheen */}
              <span className="pointer-events-none absolute inset-x-3 top-1.5 h-3 rounded-full bg-white/30" />

              <div className="flex w-full flex-col items-center">
                <h3
                  className="text-xl sm:text-2xl font-black text-white"
                  style={{ textShadow: '0 2px 0 rgba(0,0,0,0.4)' }}
                >
                  {card.title}
                </h3>

                {/* Framed Illustration */}
                <div className="mt-3 flex w-full items-center justify-center rounded-2xl bg-black/15 py-2 shadow-inner">
                  <Illustration />
                </div>

                <p className="mt-3 min-h-[2.6rem] text-xs sm:text-sm font-bold leading-snug text-white/95 drop-shadow">
                  {card.description}
                </p>

                {card.taskSummary && (
                  <div className="mt-2 w-full rounded-xl bg-black/25 px-2.5 py-1.5 text-[11px] font-extrabold text-amber-200">
                    {card.taskSummary}
                  </div>
                )}
              </div>

              <div className="mt-4 w-full">
                <button
                  type="button"
                  onClick={() => handleModePlay(card)}
                  className="relative flex h-12 w-full items-center justify-center rounded-xl border-2 border-[#92400e] bg-gradient-to-b from-[#fde047] via-[#fbbf24] to-[#f59e0b] text-xl font-black tracking-wide text-white shadow-[0_5px_0_#b45309] transition hover:brightness-110 active:translate-y-0.5"
                  style={{
                    textShadow: '0 1.5px 0 #92400e, 0 2px 4px rgba(0,0,0,0.35)',
                  }}
                >
                  PLAY
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { usePlayerStore } from '@/store/usePlayerStore';
import { MODALS } from '@/constants/gameConstants';
import { INITIAL_SKINS } from '@/data/skins';
import { getSkinById } from '@/game/entities/snake/SnakeSkinRenderer';
import { GoldCoinIcon } from '@/components/home/ArcadeIcons';
import SnakePreview from './SnakePreview';
import SkinCard from './SkinCard';
import { X } from 'lucide-react';

export default function SkinSelection() {
  const activeModal = useGameStore((s) => s.activeModal);
  const closeModal = useGameStore((s) => s.closeModal);

  const coins = usePlayerStore((s) => s.coins);
  const selectedSkinId = usePlayerStore((s) => s.selectedSkinId);
  const unlockedSkins = usePlayerStore((s) => s.unlockedSkins);
  const selectSkin = usePlayerStore((s) => s.selectSkin);
  const unlockSkin = usePlayerStore((s) => s.unlockSkin);

  const [previewSkinId, setPreviewSkinId] = useState(selectedSkinId);

  if (activeModal !== MODALS.CUSTOMIZATION && activeModal !== MODALS.SHOP) {
    return null;
  }

  const previewSkin = getSkinById(previewSkinId || selectedSkinId);
  const isPreviewUnlocked = unlockedSkins.includes(previewSkin.id);
  const isPreviewEquipped = selectedSkinId === previewSkin.id;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#030b24]/80 p-3 sm:p-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Snake Skins"
    >
      <div className="relative flex max-h-[90vh] w-full max-w-3xl flex-col rounded-3xl border-[3px] border-[#38bdf8]/70 bg-gradient-to-b from-[#1e3a8a] to-[#0f172a] p-5 sm:p-6 text-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-wide">SNAKE SKINS</h2>
            <p className="text-xs font-semibold text-sky-200">
              Preview, unlock, and equip cosmetic snake styles
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-full border border-slate-600 bg-slate-900/80 px-3 py-1">
              <GoldCoinIcon className="h-5 w-5" />
              <span className="text-sm font-black">{coins.toLocaleString()}</span>
            </div>

            <button
              type="button"
              aria-label="Close Skins"
              onClick={closeModal}
              className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#92400e] bg-gradient-to-b from-[#fde047] to-[#f59e0b] text-[#78350f] shadow-[0_3px_0_#92400e]"
            >
              <X className="h-5 w-5 stroke-[3]" />
            </button>
          </div>
        </div>

        {/* Live Large Snake Preview */}
        <div className="mt-4">
          <SnakePreview skin={previewSkin} />
          <div className="mt-2 flex items-center justify-between px-1">
            <div>
              <span className="text-sm font-black text-white">{previewSkin.name}</span>
              <span className="ml-2 text-xs font-semibold text-sky-300">
                ({previewSkin.unlockCondition})
              </span>
            </div>
            {isPreviewUnlocked && !isPreviewEquipped && (
              <button
                type="button"
                onClick={() => selectSkin(previewSkin.id)}
                className="rounded-xl bg-emerald-500 px-4 py-1 text-xs font-black text-white hover:bg-emerald-400"
              >
                EQUIP SKIN
              </button>
            )}
          </div>
        </div>

        {/* 10 Skins Grid */}
        <div className="mt-4 grid flex-1 grid-cols-2 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-5">
          {INITIAL_SKINS.map((skin) => (
            <SkinCard
              key={skin.id}
              skin={skin}
              isUnlocked={unlockedSkins.includes(skin.id)}
              isEquipped={selectedSkinId === skin.id}
              isPreviewed={previewSkin.id === skin.id}
              canAfford={coins >= skin.price}
              onPreview={(id) => setPreviewSkinId(id)}
              onSelect={(id) => {
                selectSkin(id);
                setPreviewSkinId(id);
              }}
              onUnlock={(id, price) => {
                unlockSkin(id, price);
                setPreviewSkinId(id);
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

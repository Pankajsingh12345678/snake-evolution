'use client';

import { useEffect, useState } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { usePlayerStore } from '@/store/usePlayerStore';
import { MODALS } from '@/constants/gameConstants';
import BluePatternBackground from './BluePatternBackground';
import TopNavBar from './TopNavBar';
import LeftSidebar from './LeftSidebar';
import SnakePreviewCard from './SnakePreviewCard';
import { BackgroundTileIcon, TreasureChestIcon } from './ArcadeIcons';
import GameModesModal from '@/components/modes/GameModesModal';
import QuickFeatureModal from '@/components/common/QuickFeatureModal';
import SkinSelection from '@/components/skins/SkinSelection';
import MapSelection from '@/components/maps/MapSelection';
import PlayWithFriendsModal from '@/components/multiplayer/PlayWithFriendsModal';
import { Sparkles, Users } from 'lucide-react';

export default function HomeScreen() {
  const openModal = useGameStore((s) => s.openModal);
  const chestReady = usePlayerStore((s) => s.chestReady);
  const claimChest = usePlayerStore((s) => s.claimChest);
  const startBiggerBoost = usePlayerStore((s) => s.startBiggerBoost);
  const toggleStartBigger = usePlayerStore((s) => s.toggleStartBigger);
  const hydrateFromStorage = usePlayerStore((s) => s.hydrateFromStorage);
  const [inviteCode, setInviteCode] = useState('');

  useEffect(() => {
    hydrateFromStorage();
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const roomParam = params.get('room');
      if (roomParam && roomParam.trim().length === 6) {
        setInviteCode(roomParam.trim().toUpperCase());
        openModal(MODALS.PLAY_WITH_FRIENDS);
      }
    }
  }, [hydrateFromStorage, openModal]);

  return (
    <BluePatternBackground>
      {/* Top Navigation */}
      <TopNavBar />

      {/* Middle Row: Left Sidebar, Center Snake Preview, Right Background Button */}
      <main className="my-auto flex w-full items-center justify-between gap-2 py-4">
        <LeftSidebar />

        <div className="flex flex-1 flex-col items-center justify-center">
          <SnakePreviewCard />
        </div>

        <div className="flex flex-col items-end">
          <button
            type="button"
            onClick={() => openModal(MODALS.BACKGROUND)}
            className="group flex w-20 sm:w-24 flex-col items-center rounded-2xl border-2 border-[#081a40] bg-[#0e2d66]/95 px-2 py-2 shadow-[0_5px_0_#071533] transition hover:brightness-110 active:translate-y-0.5"
          >
            <BackgroundTileIcon className="h-10 w-10 sm:h-11 sm:w-11 transition-transform group-hover:scale-105" />
            <span className="mt-0.5 text-[11px] font-extrabold text-white drop-shadow">
              Maps
            </span>
          </button>
        </div>
      </main>

      {/* Bottom Row: Chest (Ready) + Big PLAY Button + Start Bigger */}
      <footer className="flex w-full items-end justify-center gap-4 sm:gap-8 pb-3 sm:pb-6">
        {/* Left Secondary Chest Button */}
        <button
          type="button"
          onClick={claimChest}
          className="group flex flex-col items-center transition hover:scale-105 active:translate-y-0.5"
        >
          <TreasureChestIcon className="h-12 w-12 sm:h-14 sm:w-14 drop-shadow-[0_4px_6px_rgba(0,0,0,0.4)]" />
          <span
            className={`-mt-1 rounded-full border px-3 py-0.5 text-[11px] font-extrabold shadow ${
              chestReady
                ? 'border-[#081a40] bg-[#0e2d66] text-white'
                : 'border-slate-700 bg-slate-700/80 text-slate-300'
            }`}
          >
            {chestReady ? 'Ready' : 'Opened'}
          </span>
        </button>

        {/* Main Glossy PLAY + Play With Friends */}
        <div className="flex flex-col items-center gap-2.5">
          <button
            type="button"
            onClick={() => openModal(MODALS.GAME_MODES)}
            className="group relative flex h-16 w-48 sm:h-20 sm:w-64 items-center justify-center rounded-2xl border-[3px] border-[#92400e] bg-gradient-to-b from-[#fde047] via-[#fbbf24] to-[#f59e0b] shadow-[0_8px_0_#b45309,0_14px_26px_rgba(0,0,0,0.4)] transition hover:brightness-105 active:translate-y-1 active:shadow-[0_4px_0_#b45309]"
          >
            <span className="pointer-events-none absolute inset-x-2 top-1 h-4 rounded-t-xl bg-white/35" />
            <span
              className="text-3xl sm:text-4xl font-black tracking-wider text-white"
              style={{
                textShadow:
                  '0 2px 0 #92400e, 0 -1px 0 #92400e, 2px 0 0 #92400e, -2px 0 0 #92400e, 0 4px 6px rgba(0,0,0,0.35)',
              }}
            >
              PLAY
            </span>
          </button>

          <button
            type="button"
            onClick={() => openModal(MODALS.PLAY_WITH_FRIENDS)}
            className="flex items-center gap-2 rounded-xl border-2 border-[#081a40] bg-gradient-to-b from-[#38bdf8] to-[#0284c7] px-5 py-2 text-xs sm:text-sm font-black tracking-wide text-white shadow-[0_4px_0_#071533] transition hover:brightness-110 active:translate-y-0.5"
          >
            <Users className="h-4 w-4" />
            PLAY WITH FRIENDS
          </button>
        </div>

        {/* Right Secondary Start Bigger Bonus Button */}
        <div className="flex flex-col items-center">
          <span
            className="mb-1 text-center text-[11px] sm:text-xs font-black leading-tight text-[#fde047]"
            style={{
              textShadow: '0 1.5px 0 #78350f, 1px 0 0 #78350f, -1px 0 0 #78350f',
            }}
          >
            Start
            <br />
            Bigger?
          </span>
          <button
            type="button"
            onClick={toggleStartBigger}
            className={`flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl border-2 shadow-[0_5px_0_#92400e] transition hover:brightness-110 active:translate-y-0.5 ${
              startBiggerBoost
                ? 'border-[#14532d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] text-white'
                : 'border-[#92400e] bg-gradient-to-b from-[#fde047] to-[#f59e0b] text-[#7c2d12]'
            }`}
          >
            <Sparkles className="h-6 w-6 sm:h-7 sm:w-7" />
          </button>
        </div>
      </footer>

      {/* Modals */}
      <GameModesModal />
      <PlayWithFriendsModal initialRoomCode={inviteCode} />
      <SkinSelection />
      <MapSelection />
      <QuickFeatureModal />
    </BluePatternBackground>
  );
}

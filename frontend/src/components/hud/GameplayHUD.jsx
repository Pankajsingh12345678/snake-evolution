'use client';

import { useRef } from 'react';
import { useHudStore } from '@/store/useHudStore';
import { useGameStore } from '@/store/useGameStore';
import { useMultiplayerStore } from '@/store/useMultiplayerStore';
import { getSocket } from '@/services/socket/SocketClient';
import { GoldCoinIcon } from '@/components/home/ArcadeIcons';
import Minimap from '@/components/minimap/Minimap';
import Leaderboard from '@/components/leaderboard/Leaderboard';
import { Music, Pause, Play, RotateCcw, Skull, Volume2, VolumeX, Zap, Home } from 'lucide-react';

export default function GameplayHUD() {
  const score = useHudStore((s) => s.score);
  const bestScore = useHudStore((s) => s.bestScore);
  const coinsEarned = useHudStore((s) => s.coinsEarned);
  const eliminations = useHudStore((s) => s.eliminations);
  const foodCollected = useHudStore((s) => s.foodCollected);
  const boostEnergy = useHudStore((s) => s.boostEnergy);
  const objectiveTarget = useHudStore((s) => s.objectiveTarget);
  const modeTask = useHudStore((s) => s.modeTask);
  const isPaused = useHudStore((s) => s.isPaused);
  const isGameOver = useHudStore((s) => s.isGameOver);
  const isVictory = useHudStore((s) => s.isVictory);
  const mode = useHudStore((s) => s.mode);
  const activePlayers = useHudStore((s) => s.activePlayers);
  const soundEnabled = useHudStore((s) => s.soundEnabled);
  const musicEnabled = useHudStore((s) => s.musicEnabled);

  const togglePaused = useHudStore((s) => s.togglePaused);
  const triggerRestart = useHudStore((s) => s.triggerRestart);
  const toggleSound = useHudStore((s) => s.toggleSound);
  const toggleMusic = useHudStore((s) => s.toggleMusic);
  const returnHomeStore = useGameStore((s) => s.returnHome);

  const handleReturnHome = () => {
    if (mode === 'multiplayer') {
      getSocket()?.emit('room:leave');
      useMultiplayerStore.getState().leaveRoomState();
    }
    returnHomeStore();
  };

  const objectivePct = modeTask
    ? modeTask.pct
    : Math.min(100, Math.round((score / objectiveTarget) * 100));

  // Mobile touch joystick refs
  const joystickCenterRef = useRef(null);
  const touchBoostingRef = useRef(false);

  const handleJoystickMove = (e) => {
    const touch = e.touches[0];
    if (!touch || !joystickCenterRef.current || !window.__snakeTouchInput) return;
    const rect = joystickCenterRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = touch.clientX - cx;
    const dy = touch.clientY - cy;
    if (dx * dx + dy * dy > 64) {
      window.__snakeTouchInput(Math.atan2(dy, dx), touchBoostingRef.current);
    }
  };

  const handleJoystickEnd = () => {
    if (window.__snakeTouchInput) {
      window.__snakeTouchInput(null, touchBoostingRef.current);
    }
  };

  const setTouchBoost = (active) => {
    touchBoostingRef.current = active;
    if (window.__snakeTouchInput) {
      window.__snakeTouchInput(null, active);
    }
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-2.5 sm:p-4">
      {/* Top Row: Minimap (Left), Objective + Score (Center), Leaderboard (Right) */}
      <div className="flex w-full items-start justify-between gap-2">
        {/* Top-Left */}
        <div className="pointer-events-auto flex items-start gap-2.5">
          <div className="flex flex-col gap-2">
            <Minimap />
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Toggle Music"
                onClick={toggleMusic}
                className={`flex h-8 w-8 items-center justify-center rounded-lg border border-slate-600/60 bg-[#10132a]/80 text-white shadow ${
                  musicEnabled ? 'text-sky-300' : 'text-slate-500'
                }`}
              >
                <Music className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Toggle Sound"
                onClick={toggleSound}
                className={`flex h-8 w-8 items-center justify-center rounded-lg border border-slate-600/60 bg-[#10132a]/80 text-white shadow ${
                  soundEnabled ? 'text-emerald-300' : 'text-slate-500'
                }`}
              >
                {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Coins & Eliminations */}
          <div className="flex flex-col gap-1.5 pt-1">
            <div className="flex items-center gap-1.5 rounded-full bg-[#10132a]/70 px-2.5 py-1 text-xs font-black text-white">
              <GoldCoinIcon className="h-5 w-5" />
              <span>{coinsEarned}</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-full bg-[#10132a]/70 px-2.5 py-1 text-xs font-black text-emerald-300">
              <Skull className="h-4 w-4 text-emerald-400" />
              <span>{eliminations}</span>
            </div>
          </div>
        </div>

        {/* Top-Center: Objective Bar + Large Score */}
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-2 rounded-2xl border border-slate-500/40 bg-[#10132a]/75 px-3 py-1.5 shadow-lg backdrop-blur-sm">
            <span className="text-lg">🎁</span>
            <div className="flex flex-col">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] sm:text-xs font-extrabold text-white">
                  {modeTask
                    ? modeTask.title
                    : mode === 'multiplayer'
                      ? `Friends Match • ${activePlayers} Alive`
                      : `Eat ${objectiveTarget} yummies`}
                </span>
                {modeTask && !modeTask.allCompleted && (
                  <span className="rounded-full bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-black text-amber-300">
                    +{modeTask.rewardCoins}🪙 ({modeTask.completedCount + 1}/{modeTask.totalCount})
                  </span>
                )}
              </div>
              <div className="mt-1 h-2 w-36 sm:w-52 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-200"
                  style={{ width: `${objectivePct}%` }}
                />
              </div>
            </div>
          </div>

          <div
            className="mt-1.5 text-3xl sm:text-4xl font-black text-white"
            style={{
              textShadow: '0 2px 0 #0f172a, 0 4px 10px rgba(0,0,0,0.5)',
            }}
          >
            {score}
          </div>
        </div>

        {/* Top-Right: Leaderboard */}
        <div className="pointer-events-auto">
          <Leaderboard />
        </div>
      </div>

      {/* Bottom Row: Boost Energy + Pause + Mobile Touch Controls */}
      <div className="flex w-full items-end justify-between gap-4">
        {/* Mobile Joystick (visible on touch/small screens) */}
        <div
          ref={joystickCenterRef}
          onTouchStart={handleJoystickMove}
          onTouchMove={handleJoystickMove}
          onTouchEnd={handleJoystickEnd}
          className="pointer-events-auto flex md:hidden h-24 w-24 items-center justify-center rounded-full border-2 border-white/30 bg-slate-900/40 backdrop-blur-sm"
        >
          <div className="h-10 w-10 rounded-full bg-white/40" />
        </div>

        {/* Boost Energy Bar */}
        <div className="mx-auto flex items-center gap-2 rounded-2xl border border-slate-500/40 bg-[#10132a]/80 px-3 py-2 shadow-lg backdrop-blur-sm">
          <Zap className="h-4 w-4 text-amber-400" />
          <div className="h-3 w-32 sm:w-48 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-orange-500 transition-all duration-100"
              style={{ width: `${boostEnergy}%` }}
            />
          </div>
          <span className="hidden sm:inline text-[11px] font-bold text-slate-300">
            SPACE / CLICK
          </span>
        </div>

        {/* Pause & Mobile Boost */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onTouchStart={() => setTouchBoost(true)}
            onTouchEnd={() => setTouchBoost(false)}
            className="flex md:hidden h-14 w-14 items-center justify-center rounded-full border-2 border-amber-300 bg-gradient-to-b from-amber-400 to-orange-500 font-black text-white shadow-lg"
          >
            <Zap className="h-6 w-6" />
          </button>

          <button
            type="button"
            aria-label="Pause Game"
            onClick={togglePaused}
            className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#081a40] bg-[#0e2d66]/90 text-white shadow-[0_4px_0_#071533] transition hover:brightness-110 active:translate-y-0.5"
          >
            <Pause className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Pause Overlay */}
      {isPaused && !isGameOver && (
        <div className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-[#030b24]/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xs rounded-3xl border-[3px] border-[#38bdf8]/70 bg-gradient-to-b from-[#1e3a8a] to-[#0f172a] p-6 text-center text-white shadow-2xl">
            <h2 className="text-3xl font-black tracking-wide">PAUSED</h2>
            <div className="mt-5 flex flex-col gap-3">
              <button
                type="button"
                onClick={togglePaused}
                className="flex items-center justify-center gap-2 rounded-xl border-2 border-[#14532d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] py-2.5 font-black shadow-[0_4px_0_#14532d]"
              >
                <Play className="h-5 w-5" /> RESUME
              </button>
              <button
                type="button"
                onClick={triggerRestart}
                className="flex items-center justify-center gap-2 rounded-xl border-2 border-[#92400e] bg-gradient-to-b from-[#fde047] to-[#f59e0b] py-2.5 font-black text-[#78350f] shadow-[0_4px_0_#92400e]"
              >
                <RotateCcw className="h-5 w-5" /> RESTART
              </button>
              <button
                type="button"
                onClick={handleReturnHome}
                className="flex items-center justify-center gap-2 rounded-xl border-2 border-slate-700 bg-slate-800 py-2.5 font-black text-slate-200 shadow-[0_4px_0_#0f172a]"
              >
                <Home className="h-5 w-5" /> MAIN MENU
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Game Over Overlay */}
      {isGameOver && (
        <div className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-[#030b24]/80 p-4 backdrop-blur-sm">
          <div
            className={`w-full max-w-sm rounded-3xl border-[3px] bg-gradient-to-b from-[#1e293b] to-[#0f172a] p-6 text-center text-white shadow-2xl ${
              isVictory ? 'border-amber-400' : 'border-[#f43f5e]/80'
            }`}
          >
            <h2
              className={`text-3xl font-black ${
                isVictory ? 'text-amber-300' : 'text-rose-400'
              }`}
            >
              {isVictory ? 'VICTORY!' : 'GAME OVER'}
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-2.5 text-left text-xs">
              <div className="rounded-xl bg-slate-900/80 p-3">
                <div className="text-slate-400">Final Score</div>
                <div className="text-xl font-black text-white">{score}</div>
              </div>
              <div className="rounded-xl bg-slate-900/80 p-3">
                <div className="text-slate-400">Best Score</div>
                <div className="text-xl font-black text-amber-300">{bestScore}</div>
              </div>
              <div className="rounded-xl bg-slate-900/80 p-3">
                <div className="text-slate-400">Eliminations</div>
                <div className="text-xl font-black text-emerald-300">{eliminations}</div>
              </div>
              <div className="rounded-xl bg-slate-900/80 p-3">
                <div className="text-slate-400">Food Collected</div>
                <div className="text-xl font-black text-sky-300">{foodCollected}</div>
              </div>
            </div>

            <div className="mt-3 rounded-xl bg-amber-500/15 py-2 text-sm font-black text-amber-300">
              +{coinsEarned} Coins Earned!
            </div>

            <div className="mt-5 flex gap-3">
              {mode !== 'multiplayer' && (
                <button
                  type="button"
                  onClick={triggerRestart}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-[#92400e] bg-gradient-to-b from-[#fde047] to-[#f59e0b] py-3 font-black text-[#78350f] shadow-[0_4px_0_#92400e]"
                >
                  <RotateCcw className="h-4 w-4" /> PLAY AGAIN
                </button>
              )}
              <button
                type="button"
                onClick={handleReturnHome}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-slate-700 bg-slate-800 py-3 font-black text-white shadow-[0_4px_0_#0f172a]"
              >
                <Home className="h-4 w-4" /> MENU
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

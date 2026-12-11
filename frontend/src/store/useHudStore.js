import { create } from 'zustand';
import { ARENA_CONFIG } from '@/game/config/arenaConfig';

export const useHudStore = create((set) => ({
  score: 0,
  bestScore: 0,
  size: 12,
  rank: 1,
  activePlayers: 13,
  coinsEarned: 0,
  eliminations: 0,
  foodCollected: 0,
  boostEnergy: 100,
  objectiveTarget: ARENA_CONFIG.objectiveTarget,
  modeTask: null,
  leaderboard: [],
  minimap: {
    worldWidth: ARENA_CONFIG.worldWidth,
    worldHeight: ARENA_CONFIG.worldHeight,
    player: { x: 1600, y: 1600 },
    ais: [],
    foods: [],
  },
  isPaused: false,
  isGameOver: false,
  isVictory: false,
  mode: 'arena',
  restartCounter: 0,
  soundEnabled: true,
  musicEnabled: true,

  publishSnapshot: (snapshot) => set(snapshot),
  setPaused: (paused) => set({ isPaused: paused }),
  togglePaused: () => set((s) => ({ isPaused: !s.isPaused })),
  toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),
  toggleMusic: () => set((s) => ({ musicEnabled: !s.musicEnabled })),

  setGameOver: (stats) =>
    set((s) => ({
      isGameOver: true,
      isVictory: Boolean(stats.isVictory),
      isPaused: false,
      bestScore: Math.max(s.bestScore, stats.score || 0),
      score: stats.score || 0,
      eliminations: stats.eliminations || 0,
      foodCollected: stats.foodCollected || 0,
      coinsEarned: stats.coinsEarned || 0,
    })),

  triggerRestart: () =>
    set((s) => ({
      isPaused: false,
      isGameOver: false,
      isVictory: false,
      score: 0,
      eliminations: 0,
      foodCollected: 0,
      coinsEarned: 0,
      boostEnergy: 100,
      restartCounter: s.restartCounter + 1,
    })),

  resetHud: () =>
    set({
      isPaused: false,
      isGameOver: false,
      isVictory: false,
      score: 0,
      eliminations: 0,
      foodCollected: 0,
      coinsEarned: 0,
      boostEnergy: 100,
    }),
}));

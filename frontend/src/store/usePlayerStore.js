import { create } from 'zustand';
import { INITIAL_SKINS } from '@/data/skins';
import { ARENA_MAPS } from '@/data/maps';

const STORAGE_KEY = 'snake_evolution_player_v1';
const VALID_MAP_IDS = new Set(ARENA_MAPS.map((m) => m.id));

const DEFAULT_STATE = {
  level: 1,
  xp: 113,
  requiredXp: 170,
  coins: 300,
  bestScore: 0,
  totalGames: 0,
  totalEliminations: 0,
  selectedSkinId: 'classic-red',
  unlockedSkins: INITIAL_SKINS.filter((s) => s.unlockedByDefault).map((s) => s.id),
  selectedMapId: 'crystal-storm',
  unlockedMaps: ['crystal-storm'],
  selectedBackgroundId: 'crystal-storm',
  giftAvailable: true,
  chestReady: true,
  startBiggerBoost: false,
  hydrated: false,
};

function persistState(state) {
  if (typeof window === 'undefined') return;
  try {
    const payload = {
      level: state.level,
      xp: state.xp,
      requiredXp: state.requiredXp,
      coins: state.coins,
      bestScore: state.bestScore,
      totalGames: state.totalGames,
      totalEliminations: state.totalEliminations,
      selectedSkinId: state.selectedSkinId,
      unlockedSkins: state.unlockedSkins,
      selectedMapId: state.selectedMapId,
      unlockedMaps: state.unlockedMaps,
      selectedBackgroundId: state.selectedBackgroundId,
      giftAvailable: state.giftAvailable,
      chestReady: state.chestReady,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

export const usePlayerStore = create((set, get) => ({
  ...DEFAULT_STATE,

  hydrateFromStorage: () => {
    if (typeof window === 'undefined' || get().hydrated) return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const migratedMapId = VALID_MAP_IDS.has(parsed.selectedMapId)
          ? parsed.selectedMapId
          : 'crystal-storm';
        const migratedUnlockedMaps = Array.isArray(parsed.unlockedMaps)
          ? Array.from(
              new Set([
                'crystal-storm',
                ...parsed.unlockedMaps.filter((id) => VALID_MAP_IDS.has(id)),
              ])
            )
          : DEFAULT_STATE.unlockedMaps;

        set({
          ...DEFAULT_STATE,
          ...parsed,
          selectedMapId: migratedMapId,
          selectedBackgroundId: migratedMapId,
          unlockedSkins: Array.isArray(parsed.unlockedSkins)
            ? Array.from(new Set(['classic-red', ...parsed.unlockedSkins]))
            : DEFAULT_STATE.unlockedSkins,
          unlockedMaps: migratedUnlockedMaps,
          hydrated: true,
        });
      } else {
        set({ hydrated: true });
      }
    } catch {
      set({ hydrated: true });
    }
  },

  claimGift: () =>
    set((state) => {
      if (!state.giftAvailable) return state;
      const next = { ...state, giftAvailable: false, coins: state.coins + 100 };
      persistState(next);
      return next;
    }),

  claimChest: () =>
    set((state) => {
      if (!state.chestReady) return state;
      const next = { ...state, chestReady: false, coins: state.coins + 50 };
      persistState(next);
      return next;
    }),

  toggleStartBigger: () =>
    set((state) => ({ startBiggerBoost: !state.startBiggerBoost })),

  selectSkin: (skinId) =>
    set((state) => {
      if (!state.unlockedSkins.includes(skinId)) return state;
      const next = { ...state, selectedSkinId: skinId };
      persistState(next);
      return next;
    }),

  unlockSkin: (skinId, price) =>
    set((state) => {
      if (state.unlockedSkins.includes(skinId) || state.coins < price) return state;
      const next = {
        ...state,
        coins: state.coins - price,
        unlockedSkins: [...state.unlockedSkins, skinId],
        selectedSkinId: skinId,
      };
      persistState(next);
      return next;
    }),

  selectMap: (mapId) =>
    set((state) => {
      if (!state.unlockedMaps.includes(mapId)) return state;
      const next = { ...state, selectedMapId: mapId, selectedBackgroundId: mapId };
      persistState(next);
      return next;
    }),

  unlockMap: (mapId, price) =>
    set((state) => {
      if (state.unlockedMaps.includes(mapId) || state.coins < price) return state;
      const next = {
        ...state,
        coins: state.coins - price,
        unlockedMaps: [...state.unlockedMaps, mapId],
        selectedMapId: mapId,
        selectedBackgroundId: mapId,
      };
      persistState(next);
      return next;
    }),

  selectBackground: (bgId) =>
    set((state) => {
      const next = { ...state, selectedBackgroundId: bgId, selectedMapId: bgId };
      persistState(next);
      return next;
    }),

  addCoins: (amount) =>
    set((state) => {
      const next = { ...state, coins: state.coins + amount };
      persistState(next);
      return next;
    }),

  recordMatchEnd: ({ score = 0, eliminations = 0, coinsEarned = 0 }) =>
    set((state) => {
      let xp = state.xp + Math.max(10, Math.floor(score / 10));
      let level = state.level;
      let requiredXp = state.requiredXp;
      while (xp >= requiredXp) {
        xp -= requiredXp;
        level += 1;
        requiredXp = Math.round(requiredXp * 1.25);
      }
      const next = {
        ...state,
        level,
        xp,
        requiredXp,
        coins: state.coins + coinsEarned,
        bestScore: Math.max(state.bestScore, score),
        totalGames: state.totalGames + 1,
        totalEliminations: state.totalEliminations + eliminations,
      };
      persistState(next);
      return next;
    }),
}));

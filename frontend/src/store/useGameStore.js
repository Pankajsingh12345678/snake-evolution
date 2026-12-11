import { create } from 'zustand';
import { SCREENS, MODALS, GAME_MODES } from '@/constants/gameConstants';

export const useGameStore = create((set) => ({
  currentScreen: SCREENS.HOME,
  activeModal: MODALS.NONE,
  selectedMode: GAME_MODES.ARENA,
  statusBanner: null,

  openModal: (modal) => set({ activeModal: modal, statusBanner: null }),
  closeModal: () => set({ activeModal: MODALS.NONE }),
  setStatusBanner: (message) => set({ statusBanner: message }),

  startMode: (modeId) =>
    set({
      selectedMode: modeId,
      activeModal: MODALS.NONE,
      currentScreen: SCREENS.GAMEPLAY,
    }),

  returnHome: () =>
    set({
      currentScreen: SCREENS.HOME,
      activeModal: MODALS.NONE,
    }),
}));

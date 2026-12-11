import { create } from 'zustand';

const SESSION_KEY = 'snake_evolution_mp_session';

function saveSession(code, sessionToken) {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify({ code, sessionToken }));
  } catch {
    // Ignore storage errors
  }
}

function clearSession() {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}

export const useMultiplayerStore = create((set) => ({
  room: null,
  myPlayerId: null,
  sessionToken: null,
  initialState: null,
  matchResult: null,
  error: null,
  isConnecting: false,

  setError: (error) => set({ error }),
  setConnecting: (isConnecting) => set({ isConnecting }),

  setJoinedRoom: ({ room, playerId, sessionToken }) => {
    saveSession(room.code, sessionToken);
    set({
      room,
      myPlayerId: playerId,
      sessionToken,
      error: null,
      isConnecting: false,
      matchResult: null,
    });
  },

  updateRoom: (room) => set({ room }),

  setMatchStarted: ({ room, initialState }) =>
    set({
      room,
      initialState,
      matchResult: null,
      error: null,
    }),

  setMatchResult: (matchResult) => set({ matchResult }),

  leaveRoomState: () => {
    clearSession();
    set({
      room: null,
      myPlayerId: null,
      sessionToken: null,
      initialState: null,
      matchResult: null,
      error: null,
      isConnecting: false,
    });
  },
}));

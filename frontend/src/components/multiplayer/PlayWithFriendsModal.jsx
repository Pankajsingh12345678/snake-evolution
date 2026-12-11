'use client';

import { useEffect, useState } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { usePlayerStore } from '@/store/usePlayerStore';
import { useMultiplayerStore } from '@/store/useMultiplayerStore';
import { GAME_MODES, MODALS } from '@/constants/gameConstants';
import { getSocket } from '@/services/socket/SocketClient';
import { getSkinById } from '@/game/entities/snake/SnakeSkinRenderer';
import { Check, Copy, Crown, Play, Share2, Users, Wifi, WifiOff, X } from 'lucide-react';

export default function PlayWithFriendsModal({ initialRoomCode = '' }) {
  const activeModal = useGameStore((s) => s.activeModal);
  const closeModal = useGameStore((s) => s.closeModal);
  const startMode = useGameStore((s) => s.startMode);

  const selectedSkinId = usePlayerStore((s) => s.selectedSkinId);
  const selectedMapId = usePlayerStore((s) => s.selectedMapId);

  const room = useMultiplayerStore((s) => s.room);
  const myPlayerId = useMultiplayerStore((s) => s.myPlayerId);
  const error = useMultiplayerStore((s) => s.error);
  const isConnecting = useMultiplayerStore((s) => s.isConnecting);
  const setError = useMultiplayerStore((s) => s.setError);
  const setConnecting = useMultiplayerStore((s) => s.setConnecting);
  const setJoinedRoom = useMultiplayerStore((s) => s.setJoinedRoom);
  const updateRoom = useMultiplayerStore((s) => s.updateRoom);
  const setMatchStarted = useMultiplayerStore((s) => s.setMatchStarted);
  const leaveRoomState = useMultiplayerStore((s) => s.leaveRoomState);

  const [tab, setTab] = useState(initialRoomCode ? 'join' : 'create');
  const [playerName, setPlayerName] = useState('Player');
  const [joinCode, setJoinCode] = useState(initialRoomCode);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (initialRoomCode) {
      setJoinCode(initialRoomCode.toUpperCase());
      setTab('join');
    }
  }, [initialRoomCode]);

  useEffect(() => {
    if (activeModal !== MODALS.PLAY_WITH_FRIENDS) return undefined;

    const socket = getSocket();
    if (!socket) return undefined;

    const onRoomUpdated = (updatedRoom) => {
      updateRoom(updatedRoom);
    };

    const onMatchStarted = ({ room: startedRoom, initialState }) => {
      setMatchStarted({ room: startedRoom, initialState });
      startMode(GAME_MODES.MULTIPLAYER);
    };

    const onConnectError = () => {
      setConnecting(false);
      setError('Cannot connect to multiplayer server. Make sure the backend is running.');
    };

    socket.on('room:updated', onRoomUpdated);
    socket.on('match:started', onMatchStarted);
    socket.on('connect_error', onConnectError);

    return () => {
      socket.off('room:updated', onRoomUpdated);
      socket.off('match:started', onMatchStarted);
      socket.off('connect_error', onConnectError);
    };
  }, [activeModal, setConnecting, setError, setMatchStarted, startMode, updateRoom]);

  if (activeModal !== MODALS.PLAY_WITH_FRIENDS) return null;

  const handleCreateRoom = () => {
    const socket = getSocket();
    if (!socket) return;
    setConnecting(true);
    setError(null);

    socket.emit(
      'room:create',
      {
        playerName: playerName.trim() || 'Player',
        skinId: selectedSkinId,
        mapId: selectedMapId,
      },
      (res) => {
        setConnecting(false);
        if (!res?.ok) {
          setError(res?.error || 'Failed to create room.');
          return;
        }
        setJoinedRoom(res);
      }
    );
  };

  const handleJoinRoom = (e) => {
    e.preventDefault();
    const cleaned = joinCode.trim().toUpperCase();
    if (cleaned.length !== 6) {
      setError('Please enter a valid 6-character room code.');
      return;
    }

    const socket = getSocket();
    if (!socket) return;
    setConnecting(true);
    setError(null);

    socket.emit(
      'room:join',
      {
        code: cleaned,
        playerName: playerName.trim() || 'Player',
        skinId: selectedSkinId,
      },
      (res) => {
        setConnecting(false);
        if (!res?.ok) {
          setError(res?.error || 'Failed to join room.');
          return;
        }
        setJoinedRoom(res);
      }
    );
  };

  const handleStartMatch = () => {
    if (!room) return;
    const socket = getSocket();
    if (!socket) return;
    setError(null);
    socket.emit('room:start', { code: room.code }, (res) => {
      if (!res?.ok) {
        setError(res?.error || 'Unable to start match.');
      }
    });
  };

  const handleLeaveOrClose = () => {
    if (room) {
      const socket = getSocket();
      socket?.emit('room:leave');
      leaveRoomState();
    }
    closeModal();
  };

  const handleCopyCode = async () => {
    if (!room?.code) return;
    try {
      await navigator.clipboard.writeText(room.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleShareInvite = async () => {
    if (!room?.code) return;
    const inviteUrl = `${window.location.origin}/?room=${room.code}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Join my Snake Evolution room!',
          text: `Join my Snake Evolution match with room code: ${room.code}`,
          url: inviteUrl,
        });
        return;
      } catch {
        // Fall through to clipboard copy
      }
    }
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore
    }
  };

  const isHost = Boolean(room && myPlayerId && room.hostId === myPlayerId);
  const connectedCount = room ? room.players.filter((p) => p.connected).length : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#030b24]/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Play With Friends"
    >
      <div className="relative w-full max-w-md rounded-3xl border-[3px] border-[#38bdf8]/70 bg-gradient-to-b from-[#1e3a8a] to-[#0f172a] p-6 text-white shadow-2xl">
        <button
          type="button"
          aria-label="Close Play With Friends"
          onClick={handleLeaveOrClose}
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#92400e] bg-gradient-to-b from-[#fde047] to-[#f59e0b] text-[#78350f] shadow-[0_3px_0_#92400e]"
        >
          <X className="h-5 w-5 stroke-[3]" />
        </button>

        <div className="flex items-center gap-2">
          <Users className="h-6 w-6 text-amber-300" />
          <h2 className="text-2xl font-black tracking-wide">PLAY WITH FRIENDS</h2>
        </div>

        {error && (
          <div className="mt-3 rounded-xl border border-rose-400/60 bg-rose-500/20 px-3 py-2 text-xs font-bold text-rose-200">
            {error}
          </div>
        )}

        {!room ? (
          <div className="mt-4 space-y-4">
            {/* Player Name */}
            <div>
              <label className="text-xs font-bold text-sky-200">Your Nickname</label>
              <input
                type="text"
                maxLength={16}
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Enter your name"
                className="mt-1 w-full rounded-xl border-2 border-slate-700 bg-slate-900/80 px-3 py-2 text-sm font-bold text-white outline-none focus:border-sky-400"
              />
            </div>

            {/* Mode Tabs */}
            <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-950/60 p-1">
              <button
                type="button"
                onClick={() => {
                  setTab('create');
                  setError(null);
                }}
                className={`rounded-xl py-2 text-xs font-black transition ${
                  tab === 'create'
                    ? 'bg-sky-500 text-white shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                CREATE ROOM
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('join');
                  setError(null);
                }}
                className={`rounded-xl py-2 text-xs font-black transition ${
                  tab === 'join'
                    ? 'bg-sky-500 text-white shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                JOIN ROOM
              </button>
            </div>

            {tab === 'create' ? (
              <div className="space-y-3 rounded-2xl border border-slate-700/70 bg-slate-900/60 p-4">
                <p className="text-xs text-sky-100">
                  Create a private room (up to 4 players), share the 6-character code, and start when at least 2 players join.
                </p>
                <button
                  type="button"
                  disabled={isConnecting}
                  onClick={handleCreateRoom}
                  className="w-full rounded-xl border-2 border-[#92400e] bg-gradient-to-b from-[#fde047] to-[#f59e0b] py-3 text-sm font-black text-[#78350f] shadow-[0_4px_0_#92400e] disabled:opacity-60"
                >
                  {isConnecting ? 'CREATING ROOM...' : 'CREATE PRIVATE ROOM'}
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleJoinRoom}
                className="space-y-3 rounded-2xl border border-slate-700/70 bg-slate-900/60 p-4"
              >
                <div>
                  <label className="text-xs font-bold text-sky-200">6-Character Room Code</label>
                  <input
                    type="text"
                    maxLength={6}
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                    placeholder="ABC123"
                    className="mt-1 w-full rounded-xl border-2 border-slate-700 bg-slate-950/80 px-3 py-2.5 text-center font-mono text-xl font-black tracking-[0.25em] text-amber-300 uppercase outline-none focus:border-amber-400"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isConnecting}
                  className="w-full rounded-xl border-2 border-[#14532d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] py-3 text-sm font-black text-white shadow-[0_4px_0_#14532d] disabled:opacity-60"
                >
                  {isConnecting ? 'JOINING...' : 'JOIN PRIVATE ROOM'}
                </button>
              </form>
            )}
          </div>
        ) : (
          /* Active Room Lobby */
          <div className="mt-4 space-y-4">
            <div className="rounded-2xl border-2 border-amber-400/50 bg-slate-950/60 p-4 text-center">
              <div className="text-[11px] font-bold tracking-widest text-sky-300 uppercase">
                Private Room Code
              </div>
              <div className="mt-1 font-mono text-3xl font-black tracking-[0.25em] text-amber-300">
                {room.code}
              </div>

              <div className="mt-3 flex justify-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-700"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied!' : 'Copy Code'}
                </button>
                <button
                  type="button"
                  onClick={handleShareInvite}
                  className="flex items-center gap-1.5 rounded-xl bg-sky-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-sky-500"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  Share Invite
                </button>
              </div>
            </div>

            {/* Connected Players List */}
            <div className="rounded-2xl border border-slate-700/70 bg-slate-900/60 p-3">
              <div className="mb-2 flex items-center justify-between text-xs font-bold text-sky-200">
                <span>
                  Players ({room.players.length}/{room.maxPlayers})
                </span>
                <span className="text-amber-300">
                  {connectedCount < 2 ? 'Waiting for Players...' : 'Ready to Start!'}
                </span>
              </div>

              <div className="space-y-1.5">
                {room.players.map((p) => {
                  const skin = getSkinById(p.skinId);
                  return (
                    <div
                      key={p.playerId}
                      className="flex items-center justify-between rounded-xl bg-slate-950/60 px-3 py-2 text-xs font-bold"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-white/50"
                          style={{ backgroundColor: skin.headColor || skin.primaryColor }}
                        />
                        <span>{p.name}</span>
                        {p.playerId === myPlayerId && (
                          <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] text-emerald-300">
                            YOU
                          </span>
                        )}
                        {p.isHost && <Crown className="h-3.5 w-3.5 text-amber-400" />}
                      </div>

                      <div className="flex items-center gap-1 text-[11px]">
                        {p.connected ? (
                          <span className="flex items-center gap-1 text-emerald-400">
                            <Wifi className="h-3.5 w-3.5" /> Connected
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-amber-400">
                            <WifiOff className="h-3.5 w-3.5" /> Reconnecting
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {isHost ? (
              <button
                type="button"
                disabled={connectedCount < 2}
                onClick={handleStartMatch}
                className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-[#14532d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] py-3 text-sm font-black text-white shadow-[0_4px_0_#14532d] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Play className="h-4 w-4" />
                {connectedCount < 2 ? 'NEED AT LEAST 2 PLAYERS' : 'START GAME'}
              </button>
            ) : (
              <div className="rounded-xl bg-sky-950/60 py-2.5 text-center text-xs font-bold text-sky-200">
                Waiting for host to start the match...
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

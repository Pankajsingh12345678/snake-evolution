const MULTIPLAYER_CONFIG = require('../../config/multiplayerConfig');
const MultiplayerSimulation = require('../../game/simulation/MultiplayerSimulation');

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * Manages private multiplayer rooms, capacity, lifecycle, and cleanup.
 */
class RoomManager {
  constructor(io, sessionManager, reconnectionManager) {
    this.io = io;
    this.sessionManager = sessionManager;
    this.reconnectionManager = reconnectionManager;
    this.rooms = new Map();

    // Periodic cleanup of expired idle rooms
    this.cleanupTimer = setInterval(() => this._cleanupExpiredRooms(), 60000);
  }

  _generateUniqueCode() {
    for (let attempt = 0; attempt < 20; attempt += 1) {
      let code = '';
      for (let i = 0; i < 6; i += 1) {
        code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
      }
      if (!this.rooms.has(code)) return code;
    }
    return Date.now().toString(36).slice(-6).toUpperCase();
  }

  createRoom({ socket, playerName, skinId, mapId }) {
    const code = this._generateUniqueCode();
    const session = this.sessionManager.createSession({
      socketId: socket.id,
      roomCode: code,
      name: playerName,
      skinId,
    });

    const room = {
      code,
      hostId: session.playerId,
      mapId: mapId || 'crystal-storm',
      status: 'waiting', // 'waiting' | 'playing' | 'finished'
      maxPlayers: MULTIPLAYER_CONFIG.maxPlayersPerRoom,
      players: new Map([[session.playerId, session]]),
      simulation: null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    this.rooms.set(code, room);
    socket.join(code);

    return {
      ok: true,
      room: this.serializeRoom(room),
      playerId: session.playerId,
      sessionToken: session.sessionToken,
    };
  }

  joinRoom({ socket, code, playerName, skinId }) {
    const normalizedCode = String(code || '').trim().toUpperCase();
    const room = this.rooms.get(normalizedCode);

    if (!room) {
      return { ok: false, error: 'Room not found or expired.' };
    }
    if (room.status === 'playing') {
      return { ok: false, error: 'Match has already started.' };
    }
    if (room.status === 'finished') {
      return { ok: false, error: 'This match has already finished.' };
    }
    if (room.players.size >= room.maxPlayers) {
      return { ok: false, error: 'Room is full.' };
    }

    const session = this.sessionManager.createSession({
      socketId: socket.id,
      roomCode: normalizedCode,
      name: playerName,
      skinId,
    });

    room.players.set(session.playerId, session);
    room.updatedAt = Date.now();
    socket.join(normalizedCode);

    const serialized = this.serializeRoom(room);
    this.io.to(normalizedCode).emit('room:updated', serialized);

    return {
      ok: true,
      room: serialized,
      playerId: session.playerId,
      sessionToken: session.sessionToken,
    };
  }

  rejoinRoom({ socket, code, sessionToken }) {
    const normalizedCode = String(code || '').trim().toUpperCase();
    const room = this.rooms.get(normalizedCode);
    if (!room || room.status === 'finished') {
      return { ok: false, error: 'Room expired or finished.' };
    }

    const session = this.sessionManager.getByToken(sessionToken);
    if (!session || session.roomCode !== normalizedCode || !room.players.has(session.playerId)) {
      return { ok: false, error: 'Invalid session token for this room.' };
    }

    this.reconnectionManager.cancelTimeout(sessionToken);
    this.sessionManager.rebindSocket(sessionToken, socket.id);
    socket.join(normalizedCode);
    room.updatedAt = Date.now();

    const serialized = this.serializeRoom(room);
    this.io.to(normalizedCode).emit('room:updated', serialized);

    return {
      ok: true,
      room: serialized,
      playerId: session.playerId,
      sessionToken,
      gameState: room.simulation ? room.simulation.getSnapshot() : null,
    };
  }

  startMatch({ socket, code }) {
    const normalizedCode = String(code || '').trim().toUpperCase();
    const room = this.rooms.get(normalizedCode);
    if (!room) return { ok: false, error: 'Room not found.' };

    const requester = this.sessionManager.getBySocketId(socket.id);
    if (!requester || requester.playerId !== room.hostId) {
      return { ok: false, error: 'Only the room host can start the game.' };
    }
    if (room.status !== 'waiting') {
      return { ok: false, error: 'Match already started.' };
    }

    const connectedPlayers = Array.from(room.players.values()).filter((p) => p.connected);
    if (connectedPlayers.length < MULTIPLAYER_CONFIG.minPlayersToStart) {
      return { ok: false, error: 'At least 2 connected players are required to start.' };
    }

    room.status = 'playing';
    room.updatedAt = Date.now();

    room.simulation = new MultiplayerSimulation({
      roomCode: normalizedCode,
      io: this.io,
      players: connectedPlayers,
      onMatchEnd: () => {
        room.status = 'finished';
        room.updatedAt = Date.now();
        setTimeout(() => {
          this._destroyRoom(normalizedCode);
        }, 60000);
      },
    });

    const initialState = room.simulation.getSnapshot();
    this.io.to(normalizedCode).emit('match:started', {
      room: this.serializeRoom(room),
      initialState,
    });

    room.simulation.start();
    return { ok: true };
  }

  handleInput(socketId, payload) {
    const session = this.sessionManager.getBySocketId(socketId);
    if (!session) return;
    const room = this.rooms.get(session.roomCode);
    if (!room || room.status !== 'playing' || !room.simulation) return;
    room.simulation.setPlayerInput(session.playerId, payload || {});
  }

  leaveRoom(socket) {
    const session = this.sessionManager.getBySocketId(socket.id);
    if (!session) return;
    socket.leave(session.roomCode);
    this.reconnectionManager.cancelTimeout(session.sessionToken);
    this._removePlayerFromRoom(session.roomCode, session.playerId, session.sessionToken);
  }

  handleDisconnect(socketId) {
    const session = this.sessionManager.markDisconnected(socketId);
    if (!session) return;

    const room = this.rooms.get(session.roomCode);
    if (!room) return;

    this.io.to(session.roomCode).emit('room:updated', this.serializeRoom(room));

    this.reconnectionManager.scheduleDisconnectTimeout(session.sessionToken, () => {
      this._removePlayerFromRoom(session.roomCode, session.playerId, session.sessionToken);
    });
  }

  _removePlayerFromRoom(code, playerId, sessionToken) {
    const room = this.rooms.get(code);
    this.sessionManager.removeSessionByToken(sessionToken);
    if (!room) return;

    room.players.delete(playerId);
    room.updatedAt = Date.now();

    if (room.simulation && room.status === 'playing') {
      const snake = room.simulation.snakes.get(playerId);
      if (snake && snake.alive) {
        snake.alive = false;
        room.simulation.foodManager.dropFromSnake(snake);
      }
    }

    if (room.players.size === 0) {
      this._destroyRoom(code);
      return;
    }

    // Reassign host if the host left
    if (room.hostId === playerId) {
      const nextHost = Array.from(room.players.values()).find((p) => p.connected) ||
        Array.from(room.players.values())[0];
      if (nextHost) {
        room.hostId = nextHost.playerId;
      }
    }

    this.io.to(code).emit('room:updated', this.serializeRoom(room));
  }

  _destroyRoom(code) {
    const room = this.rooms.get(code);
    if (!room) return;
    if (room.simulation) {
      room.simulation.stop();
      room.simulation = null;
    }
    for (const p of room.players.values()) {
      this.reconnectionManager.cancelTimeout(p.sessionToken);
      this.sessionManager.removeSessionByToken(p.sessionToken);
    }
    this.rooms.delete(code);
  }

  _cleanupExpiredRooms() {
    const now = Date.now();
    for (const [code, room] of this.rooms.entries()) {
      if (now - room.updatedAt > MULTIPLAYER_CONFIG.roomExpireMs) {
        this._destroyRoom(code);
      }
    }
  }

  serializeRoom(room) {
    return {
      code: room.code,
      hostId: room.hostId,
      mapId: room.mapId,
      status: room.status,
      maxPlayers: room.maxPlayers,
      players: Array.from(room.players.values()).map((p) => ({
        playerId: p.playerId,
        name: p.name,
        skinId: p.skinId,
        connected: p.connected,
        isHost: p.playerId === room.hostId,
      })),
    };
  }
}

module.exports = RoomManager;

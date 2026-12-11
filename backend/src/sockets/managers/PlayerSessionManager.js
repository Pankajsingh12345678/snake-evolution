const crypto = require('crypto');

/**
 * Manages player session tokens and socket-to-session bindings,
 * preventing duplicate active sessions and supporting secure rejoin.
 */
class PlayerSessionManager {
  constructor() {
    this.sessionsByToken = new Map();
    this.tokenBySocketId = new Map();
  }

  createSession({ socketId, roomCode, name, skinId }) {
    // Prevent duplicate session for same socket
    const existingToken = this.tokenBySocketId.get(socketId);
    if (existingToken) {
      this.removeSessionByToken(existingToken);
    }

    const playerId = crypto.randomUUID();
    const sessionToken = crypto.randomBytes(24).toString('hex');

    const session = {
      playerId,
      sessionToken,
      socketId,
      roomCode,
      name: String(name || 'Player').trim().slice(0, 18) || 'Player',
      skinId: skinId || 'classic-red',
      connected: true,
      disconnectedAt: null,
    };

    this.sessionsByToken.set(sessionToken, session);
    this.tokenBySocketId.set(socketId, sessionToken);
    return session;
  }

  getByToken(sessionToken) {
    return this.sessionsByToken.get(sessionToken) || null;
  }

  getBySocketId(socketId) {
    const token = this.tokenBySocketId.get(socketId);
    if (!token) return null;
    return this.sessionsByToken.get(token) || null;
  }

  markDisconnected(socketId) {
    const session = this.getBySocketId(socketId);
    if (!session) return null;
    this.tokenBySocketId.delete(socketId);
    session.socketId = null;
    session.connected = false;
    session.disconnectedAt = Date.now();
    return session;
  }

  rebindSocket(sessionToken, newSocketId) {
    const session = this.sessionsByToken.get(sessionToken);
    if (!session) return null;
    if (session.socketId) {
      this.tokenBySocketId.delete(session.socketId);
    }
    session.socketId = newSocketId;
    session.connected = true;
    session.disconnectedAt = null;
    this.tokenBySocketId.set(newSocketId, sessionToken);
    return session;
  }

  removeSessionByToken(sessionToken) {
    const session = this.sessionsByToken.get(sessionToken);
    if (!session) return;
    if (session.socketId) {
      this.tokenBySocketId.delete(session.socketId);
    }
    this.sessionsByToken.delete(sessionToken);
  }
}

module.exports = PlayerSessionManager;

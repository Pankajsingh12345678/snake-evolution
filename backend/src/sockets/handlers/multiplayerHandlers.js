const PlayerSessionManager = require('../managers/PlayerSessionManager');
const ReconnectionManager = require('../managers/ReconnectionManager');
const RoomManager = require('../managers/RoomManager');

function registerMultiplayerHandlers(io) {
  const sessionManager = new PlayerSessionManager();
  const reconnectionManager = new ReconnectionManager();
  const roomManager = new RoomManager(io, sessionManager, reconnectionManager);

  io.on('connection', (socket) => {
    socket.on('ping_check', (callback) => {
      if (typeof callback === 'function') {
        callback({ ok: true, serverTime: Date.now() });
      }
    });

    socket.on('room:create', (payload, callback) => {
      const res = roomManager.createRoom({
        socket,
        playerName: payload?.playerName,
        skinId: payload?.skinId,
        mapId: payload?.mapId,
      });
      if (typeof callback === 'function') callback(res);
    });

    socket.on('room:join', (payload, callback) => {
      const res = roomManager.joinRoom({
        socket,
        code: payload?.code,
        playerName: payload?.playerName,
        skinId: payload?.skinId,
      });
      if (typeof callback === 'function') callback(res);
    });

    socket.on('room:rejoin', (payload, callback) => {
      const res = roomManager.rejoinRoom({
        socket,
        code: payload?.code,
        sessionToken: payload?.sessionToken,
      });
      if (typeof callback === 'function') callback(res);
    });

    socket.on('room:start', (payload, callback) => {
      const res = roomManager.startMatch({
        socket,
        code: payload?.code,
      });
      if (typeof callback === 'function') callback(res);
    });

    socket.on('room:leave', () => {
      roomManager.leaveRoom(socket);
    });

    socket.on('player:input', (payload) => {
      roomManager.handleInput(socket.id, payload);
    });

    socket.on('disconnect', () => {
      roomManager.handleDisconnect(socket.id);
    });
  });

  return { roomManager, sessionManager, reconnectionManager };
}

module.exports = { registerMultiplayerHandlers };

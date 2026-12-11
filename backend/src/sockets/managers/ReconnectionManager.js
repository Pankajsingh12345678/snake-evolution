const MULTIPLAYER_CONFIG = require('../../config/multiplayerConfig');

/**
 * Handles temporary disconnection grace windows and permanent timeout cleanup.
 */
class ReconnectionManager {
  constructor() {
    this.timers = new Map();
  }

  scheduleDisconnectTimeout(sessionToken, onExpire) {
    this.cancelTimeout(sessionToken);
    const timer = setTimeout(() => {
      this.timers.delete(sessionToken);
      onExpire(sessionToken);
    }, MULTIPLAYER_CONFIG.reconnectWindowMs);

    this.timers.set(sessionToken, timer);
  }

  cancelTimeout(sessionToken) {
    const existing = this.timers.get(sessionToken);
    if (existing) {
      clearTimeout(existing);
      this.timers.delete(sessionToken);
    }
  }

  clearAll() {
    for (const timer of this.timers.values()) {
      clearTimeout(timer);
    }
    this.timers.clear();
  }
}

module.exports = ReconnectionManager;

const MULTIPLAYER_CONFIG = require('../../config/multiplayerConfig');
const SharedFoodManager = require('./SharedFoodManager');
const { checkMultiplayerCollisions } = require('../collision/MultiplayerCollision');

function normalizeAngle(angle) {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function rotateTowards(current, target, maxStep) {
  const diff = normalizeAngle(target - current);
  if (Math.abs(diff) <= maxStep) return normalizeAngle(target);
  return normalizeAngle(current + Math.sign(diff) * maxStep);
}

/**
 * Server-authoritative 20 Hz simulation loop for a single multiplayer room.
 */
class MultiplayerSimulation {
  constructor({ roomCode, io, players, onMatchEnd }) {
    this.roomCode = roomCode;
    this.io = io;
    this.onMatchEnd = onMatchEnd;
    this.foodManager = new SharedFoodManager();
    this.snakes = new Map();
    this.tickTimer = null;
    this.lastTickAt = Date.now();
    this.ended = false;

    this._initMatch(players);
  }

  _initMatch(players) {
    this.foodManager.spawnInitialFood();

    const { worldWidth, worldHeight, snakeDefaults } = MULTIPLAYER_CONFIG;
    const cx = worldWidth * 0.5;
    const cy = worldHeight * 0.5;
    const spawnRadius = 380;

    players.forEach((p, idx) => {
      const spawnAngle = (idx / Math.max(1, players.length)) * Math.PI * 2;
      const sx = cx + Math.cos(spawnAngle) * spawnRadius;
      const sy = cy + Math.sin(spawnAngle) * spawnRadius;
      const facing = normalizeAngle(spawnAngle + Math.PI);

      const snake = {
        id: p.playerId,
        name: p.name,
        skinId: p.skinId || 'classic-red',
        x: sx,
        y: sy,
        angle: facing,
        targetAngle: facing,
        wantsBoost: false,
        isBoosting: false,
        boostEnergy: snakeDefaults.maxBoostEnergy,
        segmentCount: snakeDefaults.initialSegments,
        score: 0,
        eliminations: 0,
        foodCollected: 0,
        alive: true,
        hasDroppedFood: false,
        trail: [],
        segments: [],
      };

      this._initTrail(snake);
      this.snakes.set(p.playerId, snake);
    });
  }

  _initTrail(snake) {
    const { trailStep, segmentSpacing } = MULTIPLAYER_CONFIG.snakeDefaults;
    const totalPoints = Math.ceil(((snake.segmentCount + 4) * segmentSpacing) / trailStep);
    const backX = -Math.cos(snake.angle);
    const backY = -Math.sin(snake.angle);

    for (let i = 0; i <= totalPoints; i += 1) {
      const d = i * trailStep;
      snake.trail.push({ x: snake.x + backX * d, y: snake.y + backY * d });
    }
    this._sampleSegments(snake);
  }

  _recordTrail(snake) {
    const { trailStep, segmentSpacing } = MULTIPLAYER_CONFIG.snakeDefaults;
    snake.trail[0].x = snake.x;
    snake.trail[0].y = snake.y;

    const anchor = snake.trail[1];
    if (!anchor) {
      snake.trail.push({ x: snake.x, y: snake.y });
    } else {
      const dx = snake.x - anchor.x;
      const dy = snake.y - anchor.y;
      if (dx * dx + dy * dy >= trailStep * trailStep) {
        snake.trail.splice(1, 0, { x: snake.x, y: snake.y });
      }
    }

    const maxLen = Math.ceil(((snake.segmentCount + 6) * segmentSpacing) / trailStep) + 12;
    if (snake.trail.length > maxLen) {
      snake.trail.length = maxLen;
    }
  }

  _sampleSegments(snake) {
    const { segmentSpacing } = MULTIPLAYER_CONFIG.snakeDefaults;
    let pIdx = 0;
    let accum = 0;

    for (let s = 0; s < snake.segmentCount; s += 1) {
      const targetDist = (s + 1) * segmentSpacing;
      while (pIdx < snake.trail.length - 1) {
        const a = snake.trail[pIdx];
        const b = snake.trail[pIdx + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const segLen = Math.sqrt(dx * dx + dy * dy);

        if (accum + segLen >= targetDist || pIdx === snake.trail.length - 2) {
          const rem = targetDist - accum;
          const t = segLen > 0.001 ? Math.min(1, Math.max(0, rem / segLen)) : 0;
          if (!snake.segments[s]) snake.segments[s] = { x: 0, y: 0 };
          snake.segments[s].x = a.x + dx * t;
          snake.segments[s].y = a.y + dy * t;
          break;
        }
        accum += segLen;
        pIdx += 1;
      }
    }
    if (snake.segments.length > snake.segmentCount) {
      snake.segments.length = snake.segmentCount;
    }
  }

  setPlayerInput(playerId, { angle, boosting }) {
    const snake = this.snakes.get(playerId);
    if (!snake || !snake.alive) return;
    if (typeof angle === 'number' && Number.isFinite(angle)) {
      snake.targetAngle = normalizeAngle(angle);
    }
    snake.wantsBoost = Boolean(boosting);
  }

  start() {
    this.lastTickAt = Date.now();
    this.tickTimer = setInterval(() => this._tick(), MULTIPLAYER_CONFIG.tickIntervalMs);
  }

  _tick() {
    if (this.ended) return;

    const now = Date.now();
    const dt = Math.min((now - this.lastTickAt) / 1000, 0.08);
    this.lastTickAt = now;

    const sd = MULTIPLAYER_CONFIG.snakeDefaults;
    const allSnakes = Array.from(this.snakes.values());

    // 1. Advance alive snakes
    for (const snake of allSnakes) {
      if (!snake.alive) continue;

      if (snake.wantsBoost && snake.boostEnergy >= sd.minBoostToActivate) {
        snake.isBoosting = true;
        snake.boostEnergy = Math.max(0, snake.boostEnergy - sd.boostDrainPerSec * dt);
        if (snake.boostEnergy <= 0) snake.isBoosting = false;
      } else {
        snake.isBoosting = false;
        snake.boostEnergy = Math.min(sd.maxBoostEnergy, snake.boostEnergy + sd.boostRegenPerSec * dt);
      }

      const turnMult = snake.isBoosting ? 1.15 : 1;
      snake.angle = rotateTowards(snake.angle, snake.targetAngle, sd.turnSpeed * turnMult * dt);
      const speed = snake.isBoosting ? sd.boostSpeed : sd.baseSpeed;
      snake.x += Math.cos(snake.angle) * speed * dt;
      snake.y += Math.sin(snake.angle) * speed * dt;

      this._recordTrail(snake);
      this._sampleSegments(snake);
    }

    // 2. Authoritative collisions & food drops
    const eliminations = [];
    checkMultiplayerCollisions(allSnakes, this.foodManager, (victim, killer, reason) => {
      if (!victim || !victim.alive) return;
      victim.alive = false;
      this.foodManager.dropFromSnake(victim);

      if (killer && killer.alive) {
        killer.eliminations += 1;
        killer.score += Math.max(25, victim.segmentCount * 3);
      }

      eliminations.push({
        victimId: victim.id,
        victimName: victim.name,
        killerId: killer ? killer.id : null,
        killerName: killer ? killer.name : null,
        reason,
        x: Math.round(victim.x),
        y: Math.round(victim.y),
        skinId: victim.skinId,
      });
    });

    if (eliminations.length > 0) {
      this.io.to(this.roomCode).emit('player:eliminated', eliminations);
    }

    // 3. Broadcast state snapshot
    this.io.to(this.roomCode).emit('game:state', this.getSnapshot());

    // 4. Check match end (<= 1 snake alive)
    const aliveSnakes = allSnakes.filter((s) => s.alive);
    if (aliveSnakes.length <= 1) {
      this._finishMatch(aliveSnakes[0] || null);
    }
  }

  _finishMatch(winnerSnake) {
    if (this.ended) return;
    this.ended = true;
    this.stop();

    const rankings = Array.from(this.snakes.values())
      .sort((a, b) => {
        if (a.alive !== b.alive) return a.alive ? -1 : 1;
        return b.score - a.score;
      })
      .map((s, idx) => ({
        rank: idx + 1,
        playerId: s.id,
        name: s.name,
        skinId: s.skinId,
        score: s.score,
        eliminations: s.eliminations,
        foodCollected: s.foodCollected,
        alive: s.alive,
        coinsEarned: Math.max(
          10,
          Math.floor(s.score / 12) + s.eliminations * 15 + (idx === 0 ? 100 : 0)
        ),
      }));

    this.io.to(this.roomCode).emit('match:ended', {
      winnerId: winnerSnake ? winnerSnake.id : rankings[0]?.playerId || null,
      winnerName: winnerSnake ? winnerSnake.name : rankings[0]?.name || null,
      rankings,
    });

    if (typeof this.onMatchEnd === 'function') {
      this.onMatchEnd(this.roomCode, rankings);
    }
  }

  getSnapshot() {
    const snakes = [];
    for (const s of this.snakes.values()) {
      snakes.push({
        id: s.id,
        name: s.name,
        skinId: s.skinId,
        x: Math.round(s.x * 10) / 10,
        y: Math.round(s.y * 10) / 10,
        angle: Math.round(s.angle * 1000) / 1000,
        isBoosting: s.isBoosting,
        boostEnergy: Math.round(s.boostEnergy),
        segmentCount: s.segmentCount,
        score: s.score,
        eliminations: s.eliminations,
        foodCollected: s.foodCollected,
        alive: s.alive,
        segments: s.segments.map((seg) => ({
          x: Math.round(seg.x),
          y: Math.round(seg.y),
        })),
      });
    }

    const leaderboard = [...snakes]
      .sort((a, b) => b.score - a.score)
      .map((s, idx) => ({
        id: s.id,
        rank: idx + 1,
        name: s.name,
        score: s.score,
        skinId: s.skinId,
        alive: s.alive,
      }));

    return {
      ts: Date.now(),
      snakes,
      foods: this.foodManager.foods.map((f) => ({
        id: f.id,
        typeId: f.typeId,
        x: f.x,
        y: f.y,
        isDrop: f.isDrop,
      })),
      leaderboard,
    };
  }

  stop() {
    if (this.tickTimer) {
      clearInterval(this.tickTimer);
      this.tickTimer = null;
    }
  }
}

module.exports = MultiplayerSimulation;

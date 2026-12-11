import {
  ARENA_CONFIG,
  AI_NAMES,
  AI_PERSONALITIES,
  AI_SKINS,
  SNAKE_DEFAULTS,
} from '@/game/config/arenaConfig';
import { SnakeEntity } from '@/game/entities/snake/SnakeEntity';

/**
 * Manages 12 AI snakes with distinct personalities, food targeting,
 * obstacle/boundary avoidance, and strategic boosting.
 */
export class AIController {
  constructor(scene) {
    this.scene = scene;
    this.aiSnakes = [];
    this.decisionTimer = 0;
    this.decisionInterval = 0.12; // ~8 Hz AI decision tick
  }

  spawnAISnakes(playerX, playerY, count = ARENA_CONFIG.aiCount) {
    this.aiSnakes = [];
    this.respawnCounter = 0;
    const pad = 160;

    for (let i = 0; i < count; i += 1) {
      let sx = pad + Math.random() * (ARENA_CONFIG.worldWidth - pad * 2);
      let sy = pad + Math.random() * (ARENA_CONFIG.worldHeight - pad * 2);

      // Keep a couple of AI snakes near the initial camera view so the arena feels alive immediately
      if (i < 3) {
        const a = (i / 3) * Math.PI * 2 + 0.4;
        const d = 340 + Math.random() * 140;
        sx = Math.max(pad, Math.min(ARENA_CONFIG.worldWidth - pad, playerX + Math.cos(a) * d));
        sy = Math.max(pad, Math.min(ARENA_CONFIG.worldHeight - pad, playerY + Math.sin(a) * d));
      }

      const initialSegs = SNAKE_DEFAULTS.initialSegments + Math.floor(Math.random() * 14);
      const snake = new SnakeEntity(this.scene, {
        id: `ai-${i}`,
        name: AI_NAMES[i % AI_NAMES.length],
        isPlayer: false,
        personality: AI_PERSONALITIES[i % AI_PERSONALITIES.length],
        skin: AI_SKINS[i % AI_SKINS.length],
        x: sx,
        y: sy,
        angle: Math.random() * Math.PI * 2 - Math.PI,
        initialSegments: initialSegs,
        initialScore: (initialSegs - SNAKE_DEFAULTS.initialSegments) * 12,
      });

      snake.aiWantBoost = false;
      this.aiSnakes.push(snake);
    }
  }

  respawnOneAI(safeMargin = 160) {
    const pad = Math.max(160, safeMargin + 80);
    const sx = pad + Math.random() * Math.max(200, ARENA_CONFIG.worldWidth - pad * 2);
    const sy = pad + Math.random() * Math.max(200, ARENA_CONFIG.worldHeight - pad * 2);
    this.respawnCounter = (this.respawnCounter || 0) + 1;
    const idx = this.respawnCounter;
    const initialSegs = SNAKE_DEFAULTS.initialSegments + Math.floor(Math.random() * 8);
    const snake = new SnakeEntity(this.scene, {
      id: `ai-respawn-${idx}-${Date.now().toString(36)}`,
      name: AI_NAMES[idx % AI_NAMES.length],
      isPlayer: false,
      personality: AI_PERSONALITIES[idx % AI_PERSONALITIES.length],
      skin: AI_SKINS[idx % AI_SKINS.length],
      x: sx,
      y: sy,
      angle: Math.random() * Math.PI * 2 - Math.PI,
      initialSegments: initialSegs,
      initialScore: (initialSegs - SNAKE_DEFAULTS.initialSegments) * 12,
    });
    snake.aiWantBoost = false;
    this.aiSnakes.push(snake);
  }

  update(dt, foodManager, collisionSystem, allSnakes) {
    this.decisionTimer += dt;
    const shouldThink = this.decisionTimer >= this.decisionInterval;
    if (shouldThink) {
      this.decisionTimer = 0;
    }

    for (let i = 0; i < this.aiSnakes.length; i += 1) {
      const ai = this.aiSnakes[i];
      if (!ai.alive) continue;

      if (shouldThink) {
        this._decide(ai, foodManager, collisionSystem, allSnakes);
      }
      ai.update(dt, ai.aiWantBoost);
    }
  }

  _decide(ai, foodManager, collisionSystem, allSnakes) {
    ai.aiWantBoost = false;

    // 1. Arena boundary avoidance
    const margin = ARENA_CONFIG.boundaryMargin + 170;
    if (
      ai.x < margin ||
      ai.x > ARENA_CONFIG.worldWidth - margin ||
      ai.y < margin ||
      ai.y > ARENA_CONFIG.worldHeight - margin
    ) {
      const cx = ARENA_CONFIG.worldWidth * 0.5;
      const cy = ARENA_CONFIG.worldHeight * 0.5;
      ai.setTargetAngle(Math.atan2(cy - ai.y, cx - ai.x));
      return;
    }

    // 2. Danger avoidance: check nearby opponent segments
    const dangerRadius = ai.personality === 'Defensive' || ai.personality === 'Survivor' ? 190 : 140;
    const nearbySegments = collisionSystem.segmentHash.query(ai.x, ai.y, dangerRadius);
    let avoidX = 0;
    let avoidY = 0;
    let dangerCount = 0;

    for (let i = 0; i < nearbySegments.length; i += 1) {
      const seg = nearbySegments[i];
      if (seg.snakeId === ai.id) continue;
      const dx = ai.x - seg.x;
      const dy = ai.y - seg.y;
      const distSq = dx * dx + dy * dy;
      if (distSq > 1 && distSq < dangerRadius * dangerRadius) {
        const dist = Math.sqrt(distSq);
        avoidX += (dx / dist) * (dangerRadius - dist);
        avoidY += (dy / dist) * (dangerRadius - dist);
        dangerCount += 1;
      }
    }

    if (dangerCount > 0) {
      ai.setTargetAngle(Math.atan2(avoidY, avoidX));
      if (ai.boostEnergy > 45 && dangerCount >= 2) {
        ai.aiWantBoost = true;
      }
      return;
    }

    // 3. Aggressive / Trap Specialist: occasionally cut off nearby smaller snakes
    if (
      (ai.personality === 'Aggressive' || ai.personality === 'Trap Specialist') &&
      ai.boostEnergy > 50
    ) {
      for (let i = 0; i < allSnakes.length; i += 1) {
        const other = allSnakes[i];
        if (!other.alive || other.id === ai.id) continue;
        const dx = other.x - ai.x;
        const dy = other.y - ai.y;
        const dSq = dx * dx + dy * dy;
        if (dSq < 260 * 260 && ai.segmentCount >= other.segmentCount) {
          const leadX = other.x + Math.cos(other.angle) * 70;
          const leadY = other.y + Math.sin(other.angle) * 70;
          ai.setTargetAngle(Math.atan2(leadY - ai.y, leadX - ai.x));
          ai.aiWantBoost = true;
          return;
        }
      }
    }

    // 4. Food targeting via spatial hash
    const searchRadius = ai.personality === 'Food Hunter' ? 420 : 300;
    const nearbyFood = foodManager.foodHash.query(ai.x, ai.y, searchRadius);
    let bestFood = null;
    let bestScore = -Infinity;

    for (let i = 0; i < nearbyFood.length; i += 1) {
      const f = nearbyFood[i];
      const dx = f.x - ai.x;
      const dy = f.y - ai.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const utility = f.points * 8 - dist;
      if (utility > bestScore) {
        bestScore = utility;
        bestFood = f;
      }
    }

    if (bestFood) {
      ai.setTargetAngle(Math.atan2(bestFood.y - ai.y, bestFood.x - ai.x));
      if (bestFood.points >= 20 && ai.boostEnergy > 60) {
        ai.aiWantBoost = true;
      }
    }
  }

  destroy() {
    for (let i = 0; i < this.aiSnakes.length; i += 1) {
      this.aiSnakes[i].destroy();
    }
    this.aiSnakes = [];
  }
}

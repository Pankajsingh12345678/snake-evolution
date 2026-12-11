import { SNAKE_DEFAULTS, ARENA_CONFIG } from '@/game/config/arenaConfig';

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
 * Represents either the Player snake or an AI snake in the Phaser Arena.
 * Handles smooth curved movement, position-history trail, boost energy, growth,
 * and glossy shaded segment rendering.
 */
export class SnakeEntity {
  constructor(scene, options) {
    this.scene = scene;
    this.id = options.id;
    this.name = options.name || 'Player';
    this.isPlayer = Boolean(options.isPlayer);
    this.personality = options.personality || null;

    this.x = options.x ?? ARENA_CONFIG.worldWidth * 0.5;
    this.y = options.y ?? ARENA_CONFIG.worldHeight * 0.5;
    this.angle = options.angle ?? 0;
    this.targetAngle = this.angle;

    this.skin = options.skin || {
      primary: 0xef2323,
      secondary: 0xc81414,
      highlight: 0xff8a8a,
      bodyPalette: [0xef2323, 0xc81414],
      eyeColor: 0xffffff,
      pupilColor: 0x0f172a,
    };

    this.segmentCount = options.initialSegments || SNAKE_DEFAULTS.initialSegments;
    this.maxSegments = options.maxSegments || 180;
    this.segmentRadius = SNAKE_DEFAULTS.segmentRadius;
    this.headRadius = SNAKE_DEFAULTS.headRadius;
    this.segmentSpacing = SNAKE_DEFAULTS.segmentSpacing;

    this.score = options.initialScore || 0;
    this.eliminations = 0;
    this.foodCollected = 0;
    this.alive = true;

    this.boostEnergy = SNAKE_DEFAULTS.maxBoostEnergy;
    this.isBoosting = false;

    this.trail = [];
    this.segments = [];
    this._initTrail();

    // Graphics layers (bodies at depth 10, heads at depth 12, labels at depth 14)
    this.graphics = scene.add.graphics();
    this.graphics.setDepth(this.isPlayer ? 12 : 10);

    this.nameLabel = scene.add
      .text(this.x, this.y - 28, this.name, {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#0f172a',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 1)
      .setDepth(15);

    this.render();
  }

  _initTrail() {
    this.trail = [];
    this.segments = [];
    const totalPoints = Math.ceil(
      ((this.segmentCount + 4) * this.segmentSpacing) / SNAKE_DEFAULTS.trailStep
    );
    const backX = -Math.cos(this.angle);
    const backY = -Math.sin(this.angle);

    for (let i = 0; i <= totalPoints; i += 1) {
      const d = i * SNAKE_DEFAULTS.trailStep;
      this.trail.push({
        x: this.x + backX * d,
        y: this.y + backY * d,
      });
    }
    this._sampleSegments();
  }

  setTargetAngle(angle) {
    this.targetAngle = angle;
  }

  addGrowth(points, mass = 1) {
    this.score += points;
    this.foodCollected += 1;
    this.segmentCount = Math.min(this.maxSegments, this.segmentCount + mass);
  }

  update(dt, wantsBoost = false) {
    if (!this.alive) return;

    const safeDt = Math.min(dt, 0.05);

    // Boost energy management
    if (wantsBoost && this.boostEnergy >= SNAKE_DEFAULTS.minBoostToActivate) {
      this.isBoosting = true;
      this.boostEnergy = Math.max(
        0,
        this.boostEnergy - SNAKE_DEFAULTS.boostDrainPerSec * safeDt
      );
      if (this.boostEnergy <= 0) {
        this.isBoosting = false;
      }
    } else {
      this.isBoosting = false;
      this.boostEnergy = Math.min(
        SNAKE_DEFAULTS.maxBoostEnergy,
        this.boostEnergy + SNAKE_DEFAULTS.boostRegenPerSec * safeDt
      );
    }

    // Smooth turning
    const turnMultiplier = this.isBoosting ? 1.15 : 1;
    this.angle = rotateTowards(
      this.angle,
      this.targetAngle,
      SNAKE_DEFAULTS.turnSpeed * turnMultiplier * safeDt
    );

    const speed = this.isBoosting
      ? SNAKE_DEFAULTS.boostSpeed
      : SNAKE_DEFAULTS.baseSpeed;

    this.x += Math.cos(this.angle) * speed * safeDt;
    this.y += Math.sin(this.angle) * speed * safeDt;

    this._recordTrail();
    this._sampleSegments();
    this.render();
  }

  _recordTrail() {
    if (this.trail.length === 0) {
      this.trail.push({ x: this.x, y: this.y });
      return;
    }

    this.trail[0].x = this.x;
    this.trail[0].y = this.y;

    if (this.trail.length === 1) {
      this.trail.push({ x: this.x, y: this.y });
      return;
    }

    const anchor = this.trail[1];
    const dx = this.x - anchor.x;
    const dy = this.y - anchor.y;
    if (dx * dx + dy * dy >= SNAKE_DEFAULTS.trailStep * SNAKE_DEFAULTS.trailStep) {
      this.trail.splice(1, 0, { x: this.x, y: this.y });
    }

    const maxTrailLen =
      Math.ceil(((this.segmentCount + 6) * this.segmentSpacing) / SNAKE_DEFAULTS.trailStep) + 12;
    if (this.trail.length > maxTrailLen) {
      this.trail.length = maxTrailLen;
    }
  }

  _sampleSegments() {
    let pIdx = 0;
    let accum = 0;

    for (let s = 0; s < this.segmentCount; s += 1) {
      const targetDist = (s + 1) * this.segmentSpacing;

      while (pIdx < this.trail.length - 1) {
        const a = this.trail[pIdx];
        const b = this.trail[pIdx + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const segLen = Math.sqrt(dx * dx + dy * dy);

        if (accum + segLen >= targetDist || pIdx === this.trail.length - 2) {
          const rem = targetDist - accum;
          const t = segLen > 0.001 ? Math.min(1, Math.max(0, rem / segLen)) : 0;
          if (!this.segments[s]) {
            this.segments[s] = { x: 0, y: 0 };
          }
          this.segments[s].x = a.x + dx * t;
          this.segments[s].y = a.y + dy * t;
          break;
        }
        accum += segLen;
        pIdx += 1;
      }
    }

    if (this.segments.length > this.segmentCount) {
      this.segments.length = this.segmentCount;
    }
  }

  render() {
    if (!this.alive) return;
    const g = this.graphics;
    g.clear();

    const segs = this.segments;
    const len = segs.length;

    // 1. Soft shadow pass
    g.fillStyle(0x090b1a, 0.28);
    for (let i = len - 1; i >= 0; i -= 1) {
      const s = segs[i];
      g.fillCircle(s.x + 2, s.y + 6, this.segmentRadius * 0.95);
    }
    g.fillCircle(this.x + 2, this.y + 6, this.headRadius * 0.98);

    // 2. Body segments back-to-front so overlapping looks 3D
    for (let i = len - 1; i >= 0; i -= 1) {
      const s = segs[i];
      const tailStart = Math.floor(len * 0.8);
      let r = this.segmentRadius;
      if (i >= tailStart && len > tailStart) {
        const tailT = (i - tailStart) / Math.max(1, len - tailStart);
        r = Math.max(this.segmentRadius * 0.55, this.segmentRadius * (1 - tailT * 0.45));
      }

      const palette = this.skin.bodyPalette;
      const color = palette && palette.length
        ? palette[i % palette.length]
        : (i % 2 === 0 ? this.skin.primary : this.skin.secondary);
      g.fillStyle(color, 1);
      g.fillCircle(s.x, s.y, r);

      // Subtle dark outline
      g.lineStyle(1.5, 0x0f172a, 0.35);
      g.strokeCircle(s.x, s.y, r);

      // Glossy top highlight
      g.fillStyle(this.skin.highlight, this.isBoosting ? 0.65 : 0.42);
      g.fillEllipse(s.x - r * 0.18, s.y - r * 0.35, r * 0.9, r * 0.45);
    }

    // 3. Head
    g.fillStyle(this.skin.primary, 1);
    g.fillCircle(this.x, this.y, this.headRadius);
    g.lineStyle(2, 0x0f172a, 0.4);
    g.strokeCircle(this.x, this.y, this.headRadius);

    // Head highlight
    g.fillStyle(this.skin.highlight, 0.5);
    g.fillEllipse(
      this.x - this.headRadius * 0.15,
      this.y - this.headRadius * 0.38,
      this.headRadius * 1.0,
      this.headRadius * 0.5
    );

    // 4. Expressive Eyes
    const cos = Math.cos(this.angle);
    const sin = Math.sin(this.angle);
    const perpX = -sin;
    const perpY = cos;

    const eyeForward = this.headRadius * 0.36;
    const eyeSpread = this.headRadius * 0.48;
    const eyeR = 5.6;
    const pupilR = 2.7;

    const leftEyeX = this.x + cos * eyeForward + perpX * eyeSpread;
    const leftEyeY = this.y + sin * eyeForward + perpY * eyeSpread;
    const rightEyeX = this.x + cos * eyeForward - perpX * eyeSpread;
    const rightEyeY = this.y + sin * eyeForward - perpY * eyeSpread;

    g.fillStyle(this.skin.eyeColor ?? 0xffffff, 1);
    g.fillCircle(leftEyeX, leftEyeY, eyeR);
    g.fillCircle(rightEyeX, rightEyeY, eyeR);
    g.lineStyle(1.2, 0x0f172a, 0.85);
    g.strokeCircle(leftEyeX, leftEyeY, eyeR);
    g.strokeCircle(rightEyeX, rightEyeY, eyeR);

    g.fillStyle(this.skin.pupilColor ?? 0x0f172a, 1);
    g.fillCircle(leftEyeX + cos * 1.8, leftEyeY + sin * 1.8, pupilR);
    g.fillCircle(rightEyeX + cos * 1.8, rightEyeY + sin * 1.8, pupilR);

    // 5. Name label above head
    this.nameLabel.setPosition(this.x, this.y - this.headRadius - 8);
  }

  destroy() {
    this.alive = false;
    if (this.graphics) {
      this.graphics.destroy();
      this.graphics = null;
    }
    if (this.nameLabel) {
      this.nameLabel.destroy();
      this.nameLabel = null;
    }
  }
}

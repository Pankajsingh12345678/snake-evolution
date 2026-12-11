import { ARENA_CONFIG } from '@/game/config/arenaConfig';

/**
 * Generates procedural terrain, rocks, special features (cracks, craters, mushrooms, ruins),
 * and lightweight ambient particles for a given map definition.
 */
export class MapRenderer {
  constructor(scene, mapConfig) {
    this.scene = scene;
    this.mapConfig = mapConfig;
    this.decorations = [];
    this.particles = [];
    this.floorSprite = null;
    this.borderGraphics = null;
  }

  _ensureTextures() {
    const m = this.mapConfig;
    const groundKey = `map-ground-${m.id}`;
    const featureKey = `map-feature-${m.id}`;
    const rockKey = `map-rock-${m.id}`;

    if (!this.scene.textures.exists(groundKey)) {
      const tex = this.scene.textures.createCanvas(groundKey, 512, 512);
      m.drawGroundTile(tex.getContext(), 512, 512);
      tex.refresh();
    }

    if (!this.scene.textures.exists(featureKey)) {
      const tex = this.scene.textures.createCanvas(featureKey, 112, 112);
      m.drawSpecialFeature(tex.getContext(), 112);
      tex.refresh();
    }

    if (!this.scene.textures.exists(rockKey)) {
      const tex = this.scene.textures.createCanvas(rockKey, 68, 68);
      m.drawRock(tex.getContext(), 68);
      tex.refresh();
    }

    return { groundKey, featureKey, rockKey };
  }

  render() {
    const { worldWidth, worldHeight, boundaryMargin } = ARENA_CONFIG;
    const { groundKey, featureKey, rockKey } = this._ensureTextures();
    const m = this.mapConfig;

    // 1. World-space repeating ground terrain
    this.floorSprite = this.scene.add
      .tileSprite(0, 0, worldWidth, worldHeight, groundKey)
      .setOrigin(0, 0)
      .setDepth(0);

    // 2. Non-collidable environmental decorations scattered across the world
    const pad = boundaryMargin + 70;
    const count = m.decorationCount || 70;

    for (let i = 0; i < count; i += 1) {
      // Deterministic pseudo-random placement so terrain looks natural & balanced
      const h1 = Math.abs(Math.sin(i * 12.9898 + 1.23) * 43758.5453) % 1;
      const h2 = Math.abs(Math.sin(i * 78.233 + 4.56) * 29384.1234) % 1;
      const h3 = Math.abs(Math.sin(i * 45.164 + 7.89) * 19283.4567) % 1;

      const x = pad + h1 * (worldWidth - pad * 2);
      const y = pad + h2 * (worldHeight - pad * 2);

      const isFeature = i % 4 === 0;
      const key = isFeature ? featureKey : rockKey;
      const img = this.scene.add
        .image(x, y, key)
        .setDepth(isFeature ? 1.5 : 1.2)
        .setRotation(h3 * Math.PI * 2)
        .setScale(isFeature ? 0.9 + h3 * 0.45 : 0.7 + h3 * 0.55)
        .setAlpha(isFeature ? 0.9 : 0.8);

      this.decorations.push(img);
    }

    // 3. Lightweight floating ambient particles (dust, embers, fireflies, stars)
    const pCount = m.particleCount || 36;
    for (let i = 0; i < pCount; i += 1) {
      const px = pad + Math.random() * (worldWidth - pad * 2);
      const py = pad + Math.random() * (worldHeight - pad * 2);
      const radius = 2 + Math.random() * 2.5;
      const dot = this.scene.add
        .circle(px, py, radius, m.particleColor, 0.45)
        .setDepth(3.5);

      this.particles.push({
        sprite: dot,
        baseX: px,
        baseY: py,
        vx: (Math.random() - 0.5) * 16,
        vy: -6 - Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // 4. Arena boundary danger border
    this.borderGraphics = this.scene.add.graphics().setDepth(3);
    this.borderGraphics.lineStyle(10, m.borderColor || 0xef4444, 0.85);
    this.borderGraphics.strokeRect(
      boundaryMargin,
      boundaryMargin,
      worldWidth - boundaryMargin * 2,
      worldHeight - boundaryMargin * 2
    );
    this.borderGraphics.lineStyle(3, 0xffffff, 0.65);
    this.borderGraphics.strokeRect(
      boundaryMargin + 5,
      boundaryMargin + 5,
      worldWidth - (boundaryMargin + 5) * 2,
      worldHeight - (boundaryMargin + 5) * 2
    );
  }

  update(time, dt) {
    const t = time * 0.002;
    const { worldWidth, worldHeight, boundaryMargin } = ARENA_CONFIG;
    for (let i = 0; i < this.particles.length; i += 1) {
      const p = this.particles[i];
      p.sprite.x += p.vx * dt;
      p.sprite.y += p.vy * dt;
      p.sprite.setAlpha(0.25 + Math.abs(Math.sin(t + p.phase)) * 0.45);

      if (p.sprite.y < boundaryMargin) {
        p.sprite.y = worldHeight - boundaryMargin;
      }
      if (p.sprite.x < boundaryMargin) {
        p.sprite.x = worldWidth - boundaryMargin;
      } else if (p.sprite.x > worldWidth - boundaryMargin) {
        p.sprite.x = boundaryMargin;
      }
    }
  }

  destroy() {
    if (this.floorSprite) {
      this.floorSprite.destroy();
      this.floorSprite = null;
    }
    if (this.borderGraphics) {
      this.borderGraphics.destroy();
      this.borderGraphics = null;
    }
    for (let i = 0; i < this.decorations.length; i += 1) {
      this.decorations[i].destroy();
    }
    this.decorations = [];
    for (let i = 0; i < this.particles.length; i += 1) {
      this.particles[i].sprite.destroy();
    }
    this.particles = [];
  }
}

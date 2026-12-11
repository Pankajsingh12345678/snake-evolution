import { ARENA_CONFIG } from '@/game/config/arenaConfig';

/**
 * Generates collectible, glossy, skin-themed food drops along a defeated snake's body trail.
 */
export class FoodDropManager {
  constructor(scene, foodManager) {
    this.scene = scene;
    this.foodManager = foodManager;
  }

  _ensureDropTexture(colorHex) {
    const hexStr = colorHex.toString(16).padStart(6, '0');
    const key = `drop-orb-${hexStr}`;
    if (this.scene.textures.exists(key)) return key;

    const tex = this.scene.textures.createCanvas(key, 44, 44);
    const ctx = tex.getContext();

    // Soft drop shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(22, 36, 13, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Outer glow
    ctx.fillStyle = `#${hexStr}55`;
    ctx.beginPath();
    ctx.arc(22, 21, 16, 0, Math.PI * 2);
    ctx.fill();

    // Main glossy sphere
    ctx.fillStyle = `#${hexStr}`;
    ctx.beginPath();
    ctx.arc(22, 21, 12.5, 0, Math.PI * 2);
    ctx.fill();

    // Dark crisp rim
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Specular highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath();
    ctx.ellipse(18, 16, 4.5, 2.5, -0.5, 0, Math.PI * 2);
    ctx.fill();

    tex.refresh();
    return key;
  }

  dropFromSnake(victim) {
    if (!victim) return;

    const primary = victim.skin?.primary ?? 0xef2323;
    const secondary = victim.skin?.secondary ?? primary;
    const primaryKey = this._ensureDropTexture(primary);
    const secondaryKey = this._ensureDropTexture(secondary);

    const pad = ARENA_CONFIG.boundaryMargin + 24;
    const maxW = ARENA_CONFIG.worldWidth - pad;
    const maxH = ARENA_CONFIG.worldHeight - pad;

    // Include head + body segments so the entire remaining mass becomes collectible food
    const points = [{ x: victim.x, y: victim.y }, ...(victim.segments || [])];
    const step = points.length > 45 ? 2 : 1;

    for (let i = 0; i < points.length; i += step) {
      const pt = points[i];
      const jitterX = (Math.random() - 0.5) * 16;
      const jitterY = (Math.random() - 0.5) * 16;
      const fx = Math.max(pad, Math.min(maxW, pt.x + jitterX));
      const fy = Math.max(pad, Math.min(maxH, pt.y + jitterY));

      const texKey = i % 2 === 0 ? primaryKey : secondaryKey;
      const sprite = this.scene.add.image(fx, fy, texKey).setDepth(6).setScale(0.2);

      // Pop-in animation for dropped mass
      this.scene.tweens.add({
        targets: sprite,
        scale: 1,
        duration: 220,
        ease: 'Back.easeOut',
      });

      this.foodManager.foods.push({
        id: `drop-${Math.random().toString(36).slice(2, 9)}`,
        x: fx,
        y: fy,
        radius: 19,
        points: 18,
        mass: 1,
        sprite,
        phase: Math.random() * Math.PI * 2,
        isDrop: true,
      });
    }

    this.foodManager.rebuildSpatialHash();
  }
}

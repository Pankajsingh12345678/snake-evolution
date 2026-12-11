import { calculateEliminationReward } from '@/game/systems/rewards/EliminationRewards';

/**
 * Handles elimination visual effects, food drop conversion, and winner rewards.
 */
export class EliminationSystem {
  constructor(scene, foodDropManager) {
    this.scene = scene;
    this.foodDropManager = foodDropManager;
  }

  eliminate(victim, killer, reason = 'body', onPlayerEliminated = null) {
    if (!victim || !victim.alive) return;

    const vx = victim.x;
    const vy = victim.y;
    const primaryColor = victim.skin?.primary ?? 0xef2323;

    // 1. Mark victim dead immediately to prevent duplicate elimination triggers
    victim.alive = false;

    // 2. Play elimination burst animation at collision location
    this._playBurstEffect(vx, vy, primaryColor);

    // 3. Convert defeated snake's body trail into skin-themed food drops
    this.foodDropManager.dropFromSnake(victim);

    // 4. Remove defeated snake graphics from arena
    victim.destroy();

    // 5. Award surviving snake
    if (killer && killer.alive) {
      const reward = calculateEliminationReward(victim);
      killer.eliminations += 1;
      killer.score += reward.bonusScore;

      if (killer.isPlayer) {
        killer.bonusCoins = (killer.bonusCoins || 0) + reward.coins;
        this._spawnKillBanner(vx, vy, `ELIMINATED ${victim.name}! +${reward.coins} Coins`);
      }
    }

    // 6. Notify scene if player was eliminated
    if (victim.isPlayer && typeof onPlayerEliminated === 'function') {
      onPlayerEliminated(victim, killer, reason);
    }
  }

  _playBurstEffect(x, y, color) {
    const ring = this.scene.add.circle(x, y, 16, color, 0.45).setDepth(18);
    ring.setStrokeStyle(4, 0xffffff, 0.9);

    this.scene.tweens.add({
      targets: ring,
      scale: 3.4,
      alpha: 0,
      duration: 380,
      ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy(),
    });

    for (let i = 0; i < 8; i += 1) {
      const angle = (i / 8) * Math.PI * 2;
      const spark = this.scene.add.circle(x, y, 5, color, 0.95).setDepth(18);
      this.scene.tweens.add({
        targets: spark,
        x: x + Math.cos(angle) * 58,
        y: y + Math.sin(angle) * 58,
        alpha: 0,
        scale: 0.3,
        duration: 420,
        ease: 'Quad.easeOut',
        onComplete: () => spark.destroy(),
      });
    }
  }

  _spawnKillBanner(x, y, message) {
    const text = this.scene.add
      .text(x, y - 24, message, {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#fde047',
        stroke: '#0f172a',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(22);

    this.scene.tweens.add({
      targets: text,
      y: y - 72,
      alpha: 0,
      duration: 1100,
      ease: 'Cubic.easeOut',
      onComplete: () => text.destroy(),
    });
  }
}

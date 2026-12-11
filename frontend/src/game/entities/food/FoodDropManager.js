import { ARENA_CONFIG, FOOD_TYPES } from '@/game/config/arenaConfig';

const FOOD_BY_ID = new Map(FOOD_TYPES.map((f) => [f.id, f]));

/**
 * Converts an eliminated snake's body trail into actual collectible food sprites
 * matching the snake's recorded food consumption history (or normal food assets
 * if no food history exists), with zero circular orbs or glow circles.
 */
export class FoodDropManager {
  constructor(scene, foodManager, foodHistoryManager = null) {
    this.scene = scene;
    this.foodManager = foodManager;
    this.foodHistoryManager = foodHistoryManager;
    this.droppedSnakeIds = new Set();
  }

  dropFromSnake(victim) {
    if (!victim || victim.hasDroppedFood || this.droppedSnakeIds.has(victim.id)) {
      return;
    }

    // Prevent duplicate death-drop generation
    victim.hasDroppedFood = true;
    this.droppedSnakeIds.add(victim.id);

    const pad = ARENA_CONFIG.boundaryMargin + 26;
    const maxW = ARENA_CONFIG.worldWidth - pad;
    const maxH = ARENA_CONFIG.worldHeight - pad;

    const rawPoints = [{ x: victim.x, y: victim.y }, ...(victim.segments || [])];
    const step = rawPoints.length > 56 ? 2 : 1;
    const dropPoints = [];
    for (let i = 0; i < rawPoints.length; i += step) {
      dropPoints.push(rawPoints[i]);
    }

    // Use the eliminated snake's recorded food history proportionally
    const historyDrops = this.foodHistoryManager
      ? this.foodHistoryManager.getProportionalDropList(victim.id, dropPoints.length)
      : [];

    for (let i = 0; i < dropPoints.length; i += 1) {
      const pt = dropPoints[i];
      const scatterAngle = i * 2.39996 + (Math.random() - 0.5) * 0.6;
      const scatterDist = 14 + Math.random() * 24;
      const fx = Math.max(pad, Math.min(maxW, pt.x + Math.cos(scatterAngle) * scatterDist));
      const fy = Math.max(pad, Math.min(maxH, pt.y + Math.sin(scatterAngle) * scatterDist));

      const historyItem = historyDrops[i];
      const foodType =
        (historyItem && FOOD_BY_ID.get(historyItem.typeId)) ||
        this.foodManager._pickRandomFoodType();

      const textureKey = `food-${foodType.id}`;
      const sprite = this.scene.add
        .image(pt.x, pt.y, textureKey)
        .setDepth(5)
        .setScale(0.25);

      // Subtle pop & scatter animation using the exact normal food artwork
      this.scene.tweens.add({
        targets: sprite,
        x: fx,
        y: fy,
        scale: 0.95,
        duration: 240,
        ease: 'Back.easeOut',
      });

      this.foodManager.foods.push({
        id: `drop-${victim.id}-${i}-${Math.random().toString(36).slice(2, 7)}`,
        typeId: foodType.id,
        label: foodType.label,
        textureKey,
        x: fx,
        y: fy,
        radius: 20,
        points: foodType.points,
        mass: foodType.mass,
        sprite,
        phase: Math.random() * Math.PI * 2,
        isDrop: true,
        collected: false,
      });
    }

    if (this.foodHistoryManager) {
      this.foodHistoryManager.clearHistory(victim.id);
    }

    this.foodManager.rebuildSpatialHash();
  }

  reset() {
    this.droppedSnakeIds.clear();
  }
}

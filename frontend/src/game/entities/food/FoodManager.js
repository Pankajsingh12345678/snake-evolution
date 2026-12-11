import { ARENA_CONFIG, FOOD_TYPES } from '@/game/config/arenaConfig';
import { SpatialHash } from '@/game/utils/SpatialHash';

/**
 * Spawns, animates, and manages colorful food items in the arena,
 * including dropped food when snakes are eliminated.
 */
export class FoodManager {
  constructor(scene) {
    this.scene = scene;
    this.foods = [];
    this.foodHash = new SpatialHash(140);
    this.totalWeight = FOOD_TYPES.reduce((sum, f) => sum + f.weight, 0);
  }

  _pickRandomFoodType() {
    let roll = Math.random() * this.totalWeight;
    for (let i = 0; i < FOOD_TYPES.length; i += 1) {
      roll -= FOOD_TYPES[i].weight;
      if (roll <= 0) return FOOD_TYPES[i];
    }
    return FOOD_TYPES[0];
  }

  spawnInitialFood(playerX, playerY) {
    // Ensure plenty of colorful food is immediately visible around the player
    for (let i = 0; i < ARENA_CONFIG.initialVisibleFoodCount; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 110 + Math.random() * 420;
      const fx = Math.max(
        ARENA_CONFIG.boundaryMargin + 30,
        Math.min(ARENA_CONFIG.worldWidth - ARENA_CONFIG.boundaryMargin - 30, playerX + Math.cos(angle) * dist)
      );
      const fy = Math.max(
        ARENA_CONFIG.boundaryMargin + 30,
        Math.min(ARENA_CONFIG.worldHeight - ARENA_CONFIG.boundaryMargin - 30, playerY + Math.sin(angle) * dist)
      );
      this.spawnFoodAt(fx, fy);
    }

    // Distribute remaining food across the entire arena
    const remaining = ARENA_CONFIG.initialFoodCount - ARENA_CONFIG.initialVisibleFoodCount;
    for (let i = 0; i < remaining; i += 1) {
      this.spawnRandomFood();
    }

    this.rebuildSpatialHash();
  }

  spawnRandomFood() {
    const pad = ARENA_CONFIG.boundaryMargin + 40;
    const x = pad + Math.random() * (ARENA_CONFIG.worldWidth - pad * 2);
    const y = pad + Math.random() * (ARENA_CONFIG.worldHeight - pad * 2);
    return this.spawnFoodAt(x, y);
  }

  spawnFoodAt(x, y, forcedType = null) {
    const type = forcedType || this._pickRandomFoodType();
    const sprite = this.scene.add
      .image(x, y, `food-${type.id}`)
      .setDepth(5)
      .setScale(0.95);

    const foodItem = {
      id: `${type.id}-${Math.random().toString(36).slice(2, 9)}`,
      x,
      y,
      radius: 20,
      points: type.points,
      mass: type.mass,
      sprite,
      phase: Math.random() * Math.PI * 2,
    };

    this.foods.push(foodItem);
    return foodItem;
  }

  dropFoodFromSnake(snake) {
    if (!snake || !snake.segments) return;
    // Drop a trail of high-value food along the eliminated snake's body
    for (let i = 0; i < snake.segments.length; i += 2) {
      const seg = snake.segments[i];
      const jitterX = (Math.random() - 0.5) * 18;
      const jitterY = (Math.random() - 0.5) * 18;
      const fx = Math.max(
        ARENA_CONFIG.boundaryMargin + 20,
        Math.min(ARENA_CONFIG.worldWidth - ARENA_CONFIG.boundaryMargin - 20, seg.x + jitterX)
      );
      const fy = Math.max(
        ARENA_CONFIG.boundaryMargin + 20,
        Math.min(ARENA_CONFIG.worldHeight - ARENA_CONFIG.boundaryMargin - 20, seg.y + jitterY)
      );
      this.spawnFoodAt(fx, fy, FOOD_TYPES[7]); // Cake / rich dropped food
    }
    this.rebuildSpatialHash();
  }

  collectFood(foodItem, collectorSnake) {
    const idx = this.foods.indexOf(foodItem);
    if (idx === -1) return;

    this.foods.splice(idx, 1);

    if (collectorSnake.isPlayer) {
      this._spawnFloatingScore(foodItem.x, foodItem.y, foodItem.points);
    }

    if (foodItem.sprite) {
      foodItem.sprite.destroy();
    }

    collectorSnake.addGrowth(foodItem.points, foodItem.mass);

    // Respawn to maintain arena food density
    if (this.foods.length < ARENA_CONFIG.initialFoodCount) {
      this.spawnRandomFood();
    }
  }

  _spawnFloatingScore(x, y, points) {
    const txt = this.scene.add
      .text(x, y - 10, `+${points}`, {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#4ade80',
        stroke: '#052e16',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(20);

    this.scene.tweens.add({
      targets: txt,
      y: y - 42,
      alpha: 0,
      duration: 650,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  rebuildSpatialHash() {
    this.foodHash.clear();
    for (let i = 0; i < this.foods.length; i += 1) {
      const f = this.foods[i];
      this.foodHash.insert(f, f.x, f.y, f.radius);
    }
  }

  update(time) {
    // Gentle scale breathing for food sprites
    const t = time * 0.004;
    for (let i = 0; i < this.foods.length; i += 1) {
      const f = this.foods[i];
      const pulse = 0.94 + Math.sin(t + f.phase) * 0.06;
      f.sprite.setScale(pulse);
    }
  }

  destroy() {
    for (let i = 0; i < this.foods.length; i += 1) {
      if (this.foods[i].sprite) {
        this.foods[i].sprite.destroy();
      }
    }
    this.foods = [];
    this.foodHash.clear();
  }
}

const MULTIPLAYER_CONFIG = require('../../config/multiplayerConfig');

const FOOD_BY_ID = new Map(MULTIPLAYER_CONFIG.foodTypes.map((f) => [f.id, f]));
const TOTAL_WEIGHT = MULTIPLAYER_CONFIG.foodTypes.reduce((sum, f) => sum + f.weight, 0);

/**
 * Server-authoritative shared food & per-snake food consumption history manager.
 */
class SharedFoodManager {
  constructor() {
    this.foods = [];
    this.histories = new Map();
    this.nextFoodSeq = 1;
  }

  _pickRandomFoodType() {
    let roll = Math.random() * TOTAL_WEIGHT;
    for (const f of MULTIPLAYER_CONFIG.foodTypes) {
      roll -= f.weight;
      if (roll <= 0) return f;
    }
    return MULTIPLAYER_CONFIG.foodTypes[0];
  }

  spawnInitialFood() {
    this.foods = [];
    this.histories.clear();
    for (let i = 0; i < MULTIPLAYER_CONFIG.initialFoodCount; i += 1) {
      this.spawnRandomFood();
    }
  }

  spawnRandomFood() {
    const pad = MULTIPLAYER_CONFIG.boundaryMargin + 40;
    const x = Math.round(pad + Math.random() * (MULTIPLAYER_CONFIG.worldWidth - pad * 2));
    const y = Math.round(pad + Math.random() * (MULTIPLAYER_CONFIG.worldHeight - pad * 2));
    const type = this._pickRandomFoodType();
    return this.spawnFoodAt(x, y, type, false);
  }

  spawnFoodAt(x, y, type, isDrop = false) {
    const food = {
      id: this.nextFoodSeq++,
      typeId: type.id,
      x: Math.round(x),
      y: Math.round(y),
      radius: 20,
      points: type.points,
      mass: type.mass,
      isDrop,
      collected: false,
    };
    this.foods.push(food);
    return food;
  }

  recordConsumption(snakeId, food) {
    if (!snakeId || !food || !food.typeId) return;
    let map = this.histories.get(snakeId);
    if (!map) {
      map = new Map();
      this.histories.set(snakeId, map);
    }
    map.set(food.typeId, (map.get(food.typeId) || 0) + 1);
  }

  collectFood(food, snake) {
    if (!food || food.collected || !snake || !snake.alive) return false;
    const idx = this.foods.indexOf(food);
    if (idx === -1) return false;

    food.collected = true;
    this.foods.splice(idx, 1);

    this.recordConsumption(snake.id, food);
    snake.score += food.points;
    snake.foodCollected += 1;
    snake.segmentCount = Math.min(
      MULTIPLAYER_CONFIG.snakeDefaults.maxSegments,
      snake.segmentCount + food.mass
    );

    if (this.foods.length < MULTIPLAYER_CONFIG.initialFoodCount) {
      this.spawnRandomFood();
    }
    return true;
  }

  dropFromSnake(victim) {
    if (!victim || victim.hasDroppedFood) return;
    victim.hasDroppedFood = true;

    const pad = MULTIPLAYER_CONFIG.boundaryMargin + 26;
    const maxW = MULTIPLAYER_CONFIG.worldWidth - pad;
    const maxH = MULTIPLAYER_CONFIG.worldHeight - pad;

    const rawPoints = [{ x: victim.x, y: victim.y }, ...(victim.segments || [])];
    const step = rawPoints.length > 56 ? 2 : 1;
    const dropPoints = [];
    for (let i = 0; i < rawPoints.length; i += step) {
      dropPoints.push(rawPoints[i]);
    }

    const histMap = this.histories.get(victim.id);
    const expanded = [];
    if (histMap && histMap.size > 0) {
      for (const [typeId, qty] of histMap.entries()) {
        const meta = FOOD_BY_ID.get(typeId);
        if (!meta) continue;
        for (let q = 0; q < qty; q += 1) {
          expanded.push(meta);
        }
      }
    }

    for (let i = 0; i < dropPoints.length; i += 1) {
      const pt = dropPoints[i];
      const scatterAngle = i * 2.39996 + (Math.random() - 0.5) * 0.6;
      const scatterDist = 14 + Math.random() * 22;
      const fx = Math.max(pad, Math.min(maxW, pt.x + Math.cos(scatterAngle) * scatterDist));
      const fy = Math.max(pad, Math.min(maxH, pt.y + Math.sin(scatterAngle) * scatterDist));

      const foodType =
        expanded.length > 0
          ? expanded[i % expanded.length]
          : this._pickRandomFoodType();

      this.spawnFoodAt(fx, fy, foodType, true);
    }

    this.histories.delete(victim.id);
  }
}

module.exports = SharedFoodManager;

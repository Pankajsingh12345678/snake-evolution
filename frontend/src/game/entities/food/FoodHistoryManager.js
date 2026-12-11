import { FOOD_TYPES } from '../../config/arenaConfig.js';

const FOOD_BY_ID = new Map(FOOD_TYPES.map((f) => [f.id, f]));

/**
 * Tracks food consumed by every snake (player and AI) separately by snake ID,
 * and computes proportional food-drop lists when a snake is eliminated.
 */
export class FoodHistoryManager {
  constructor() {
    this.histories = new Map();
  }

  _ensureSnake(snakeId) {
    let record = this.histories.get(snakeId);
    if (!record) {
      record = {
        counts: new Map(),
        totalCount: 0,
        totalPoints: 0,
      };
      this.histories.set(snakeId, record);
    }
    return record;
  }

  /**
   * Records a single food consumption immediately for `snakeId`.
   */
  recordConsumption(snakeId, foodItem) {
    if (!snakeId || !foodItem || !foodItem.typeId) return;

    const record = this._ensureSnake(snakeId);
    const typeId = foodItem.typeId;
    const baseMeta = FOOD_BY_ID.get(typeId);

    let entry = record.counts.get(typeId);
    if (!entry) {
      entry = {
        typeId,
        label: foodItem.label || baseMeta?.label || typeId,
        points: foodItem.points ?? baseMeta?.points ?? 10,
        mass: foodItem.mass ?? baseMeta?.mass ?? 1,
        textureKey: foodItem.textureKey || `food-${typeId}`,
        quantity: 0,
      };
      record.counts.set(typeId, entry);
    }

    entry.quantity += 1;
    record.totalCount += 1;
    record.totalPoints += entry.points;
  }

  /**
   * Returns a read-only summary of all food types consumed by `snakeId`.
   */
  getHistory(snakeId) {
    const record = this.histories.get(snakeId);
    if (!record) {
      return { items: [], totalCount: 0, totalPoints: 0 };
    }
    return {
      items: Array.from(record.counts.values()),
      totalCount: record.totalCount,
      totalPoints: record.totalPoints,
    };
  }

  /**
   * Builds an ordered list of `targetDropCount` food definitions reflecting
   * the snake's actual consumed food types in corresponding proportions.
   * Returns an empty array if the snake has not consumed any tracked food.
   */
  getProportionalDropList(snakeId, targetDropCount) {
    const record = this.histories.get(snakeId);
    if (!record || record.totalCount === 0 || targetDropCount <= 0) {
      return [];
    }

    const entries = Array.from(record.counts.values());
    const drops = [];

    if (targetDropCount >= record.totalCount) {
      // Include every single consumed food item first
      for (let i = 0; i < entries.length; i += 1) {
        const e = entries[i];
        for (let q = 0; q < e.quantity; q += 1) {
          drops.push({ ...e });
        }
      }

      // Fill remaining body-mass slots proportionally to the snake's diet
      let idx = 0;
      const snapshotLen = drops.length;
      while (drops.length < targetDropCount && snapshotLen > 0) {
        drops.push({ ...drops[idx % snapshotLen] });
        idx += 1;
      }
    } else {
      // Scale down proportionally while keeping at least 1 of top eaten types
      let allocated = 0;
      const scaled = entries.map((e) => {
        const exact = (e.quantity / record.totalCount) * targetDropCount;
        const count = Math.max(1, Math.floor(exact));
        allocated += count;
        return { entry: e, count, remainder: exact - Math.floor(exact) };
      });

      // Trim if minimum-1 allocation exceeded targetDropCount
      scaled.sort((a, b) => b.count - a.count);
      while (allocated > targetDropCount) {
        const candidate = scaled.find((s) => s.count > 1) || scaled[0];
        if (!candidate || candidate.count <= 0) break;
        candidate.count -= 1;
        allocated -= 1;
      }

      // Distribute any remaining slots by largest remainder
      scaled.sort((a, b) => b.remainder - a.remainder);
      let rIdx = 0;
      while (allocated < targetDropCount && scaled.length > 0) {
        scaled[rIdx % scaled.length].count += 1;
        allocated += 1;
        rIdx += 1;
      }

      for (let i = 0; i < scaled.length; i += 1) {
        const { entry, count } = scaled[i];
        for (let c = 0; c < count; c += 1) {
          drops.push({ ...entry });
        }
      }
    }

    // Interleave/shuffle slightly so different food types spread naturally along the body
    for (let i = drops.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = drops[i];
      drops[i] = drops[j];
      drops[j] = tmp;
    }

    return drops;
  }

  clearHistory(snakeId) {
    this.histories.delete(snakeId);
  }

  clearAll() {
    this.histories.clear();
  }
}

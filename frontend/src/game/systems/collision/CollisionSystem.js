import { ARENA_CONFIG } from '@/game/config/arenaConfig';
import { SpatialHash } from '@/game/utils/SpatialHash';
import { resolveSizeBasedCollision } from './SizeBasedCombat';

/**
 * Handles spatial-hash-optimized food collection, snake-vs-snake collisions,
 * head-to-head rules, and arena boundary elimination.
 */
export class CollisionSystem {
  constructor() {
    this.segmentHash = new SpatialHash(110);
  }

  update(snakes, foodManager, onEliminate) {
    // 1. Rebuild segment spatial hash
    this.segmentHash.clear();
    for (let i = 0; i < snakes.length; i += 1) {
      const snake = snakes[i];
      if (!snake.alive) continue;
      for (let s = 0; s < snake.segments.length; s += 1) {
        const seg = snake.segments[s];
        this.segmentHash.insert(
          { snakeId: snake.id, snake, x: seg.x, y: seg.y },
          seg.x,
          seg.y,
          snake.segmentRadius
        );
      }
    }

    // 2. Rebuild food spatial hash & check food collection
    foodManager.rebuildSpatialHash();
    for (let i = 0; i < snakes.length; i += 1) {
      const snake = snakes[i];
      if (!snake.alive) continue;

      const nearbyFoods = foodManager.foodHash.query(
        snake.x,
        snake.y,
        snake.headRadius + 24
      );
      for (let f = 0; f < nearbyFoods.length; f += 1) {
        const food = nearbyFoods[f];
        const dx = food.x - snake.x;
        const dy = food.y - snake.y;
        const eatRadius = snake.headRadius + food.radius;
        if (dx * dx + dy * dy <= eatRadius * eatRadius) {
          foodManager.collectFood(food, snake);
        }
      }
    }

    // 3. Check boundary, head-vs-body, and head-vs-head collisions
    const minBound = ARENA_CONFIG.boundaryMargin;
    const maxW = ARENA_CONFIG.worldWidth - ARENA_CONFIG.boundaryMargin;
    const maxH = ARENA_CONFIG.worldHeight - ARENA_CONFIG.boundaryMargin;

    for (let i = 0; i < snakes.length; i += 1) {
      const snake = snakes[i];
      if (!snake.alive) continue;

      // Arena boundary collision
      if (
        snake.x - snake.headRadius < minBound ||
        snake.x + snake.headRadius > maxW ||
        snake.y - snake.headRadius < minBound ||
        snake.y + snake.headRadius > maxH
      ) {
        onEliminate(snake, null, 'boundary');
        continue;
      }

      // Head vs opponent body segments (size-based combat)
      const nearbySegs = this.segmentHash.query(
        snake.x,
        snake.y,
        snake.headRadius + snake.segmentRadius
      );

      for (let s = 0; s < nearbySegs.length; s += 1) {
        const seg = nearbySegs[s];
        if (seg.snakeId === snake.id || !seg.snake.alive) continue;
        const dx = seg.x - snake.x;
        const dy = seg.y - snake.y;
        const hitDist = snake.headRadius + seg.snake.segmentRadius * 0.78;
        if (dx * dx + dy * dy <= hitDist * hitDist) {
          const outcome = resolveSizeBasedCollision(snake, seg.snake, 'body');
          if (outcome && outcome.loser) {
            onEliminate(outcome.loser, outcome.winner, 'body');
          }
          break;
        }
      }

      if (!snake.alive) continue;

      // Head-to-head collision (size-based combat)
      for (let j = i + 1; j < snakes.length; j += 1) {
        const other = snakes[j];
        if (!other.alive) continue;
        const dx = other.x - snake.x;
        const dy = other.y - snake.y;
        const hitDist = snake.headRadius + other.headRadius * 0.85;
        if (dx * dx + dy * dy <= hitDist * hitDist) {
          const outcome = resolveSizeBasedCollision(snake, other, 'head');
          if (outcome) {
            if (outcome.isTie) {
              onEliminate(snake, other, 'head');
              onEliminate(other, snake, 'head');
            } else if (outcome.loser) {
              onEliminate(outcome.loser, outcome.winner, 'head');
            }
          }
          break;
        }
      }
    }
  }
}

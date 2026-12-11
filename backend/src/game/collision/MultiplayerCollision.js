const MULTIPLAYER_CONFIG = require('../../config/multiplayerConfig');

/**
 * Server-authoritative collision & size-based combat resolution.
 */
function resolveSizeBasedCombat(attacker, defender, type = 'body') {
  if (!attacker || !defender || !attacker.alive || !defender.alive) return null;

  const diff = attacker.segmentCount - defender.segmentCount;
  const tol = MULTIPLAYER_CONFIG.combatTolerance;

  if (diff > tol) return { winner: attacker, loser: defender, isTie: false };
  if (diff < -tol) return { winner: defender, loser: attacker, isTie: false };

  if (type === 'head') {
    if (attacker.segmentCount > defender.segmentCount) {
      return { winner: attacker, loser: defender, isTie: false };
    }
    if (defender.segmentCount > attacker.segmentCount) {
      return { winner: defender, loser: attacker, isTie: false };
    }
    return { winner: null, loser: null, isTie: true };
  }

  return { winner: defender, loser: attacker, isTie: false };
}

function checkMultiplayerCollisions(snakes, foodManager, onEliminate) {
  const { worldWidth, worldHeight, boundaryMargin, snakeDefaults } = MULTIPLAYER_CONFIG;

  // 1. Food collection
  for (let i = 0; i < snakes.length; i += 1) {
    const snake = snakes[i];
    if (!snake.alive) continue;

    for (let f = foodManager.foods.length - 1; f >= 0; f -= 1) {
      const food = foodManager.foods[f];
      if (!food || food.collected) continue;
      const dx = food.x - snake.x;
      const dy = food.y - snake.y;
      const r = snakeDefaults.headRadius + food.radius;
      if (dx * dx + dy * dy <= r * r) {
        foodManager.collectFood(food, snake);
      }
    }
  }

  // 2. Boundary & snake-vs-snake collisions
  const maxW = worldWidth - boundaryMargin;
  const maxH = worldHeight - boundaryMargin;

  for (let i = 0; i < snakes.length; i += 1) {
    const snake = snakes[i];
    if (!snake.alive) continue;

    if (
      snake.x - snakeDefaults.headRadius < boundaryMargin ||
      snake.x + snakeDefaults.headRadius > maxW ||
      snake.y - snakeDefaults.headRadius < boundaryMargin ||
      snake.y + snakeDefaults.headRadius > maxH
    ) {
      onEliminate(snake, null, 'boundary');
      continue;
    }

    // Head vs other snakes' bodies
    for (let j = 0; j < snakes.length; j += 1) {
      if (i === j) continue;
      const other = snakes[j];
      if (!other.alive) continue;

      let hitBody = false;
      const hitDist = snakeDefaults.headRadius + snakeDefaults.segmentRadius * 0.78;
      const hitDistSq = hitDist * hitDist;

      for (let s = 0; s < other.segments.length; s += 1) {
        const seg = other.segments[s];
        const dx = seg.x - snake.x;
        const dy = seg.y - snake.y;
        if (dx * dx + dy * dy <= hitDistSq) {
          hitBody = true;
          break;
        }
      }

      if (hitBody) {
        const outcome = resolveSizeBasedCombat(snake, other, 'body');
        if (outcome && outcome.loser) {
          onEliminate(outcome.loser, outcome.winner, 'body');
        }
        break;
      }
    }

    if (!snake.alive) continue;

    // Head-to-head
    for (let j = i + 1; j < snakes.length; j += 1) {
      const other = snakes[j];
      if (!other.alive) continue;
      const dx = other.x - snake.x;
      const dy = other.y - snake.y;
      const hitDist = snakeDefaults.headRadius + snakeDefaults.headRadius * 0.85;
      if (dx * dx + dy * dy <= hitDist * hitDist) {
        const outcome = resolveSizeBasedCombat(snake, other, 'head');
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

module.exports = { checkMultiplayerCollisions };

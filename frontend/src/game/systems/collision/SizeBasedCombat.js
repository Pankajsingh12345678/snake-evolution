export const COMBAT_CONFIG = {
  sizeTolerance: 2, // Segments within +/- 2 are treated as equal size
};

/**
 * Resolves size-based collision between an attacker (head) and defender (body or head).
 * Returns { winner, loser, isTie } or null if invalid.
 */
export function resolveSizeBasedCollision(attacker, defender, collisionType = 'body') {
  if (!attacker || !defender || !attacker.alive || !defender.alive) {
    return null;
  }

  const diff = attacker.segmentCount - defender.segmentCount;

  if (diff > COMBAT_CONFIG.sizeTolerance) {
    return { winner: attacker, loser: defender, isTie: false };
  }

  if (diff < -COMBAT_CONFIG.sizeTolerance) {
    return { winner: defender, loser: attacker, isTie: false };
  }

  // Within tolerance (nearly equal size)
  if (collisionType === 'head') {
    if (attacker.segmentCount > defender.segmentCount) {
      return { winner: attacker, loser: defender, isTie: false };
    }
    if (defender.segmentCount > attacker.segmentCount) {
      return { winner: defender, loser: attacker, isTie: false };
    }
    return { winner: null, loser: null, isTie: true };
  }

  // For head-vs-body at equal size, the snake whose head hit the body is eliminated
  return { winner: defender, loser: attacker, isTie: false };
}

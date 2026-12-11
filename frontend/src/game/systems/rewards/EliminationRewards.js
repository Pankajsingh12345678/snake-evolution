/**
 * Calculates coin and score rewards when a snake eliminates another snake.
 */
export function calculateEliminationReward(victim) {
  const victimMass = victim ? victim.segmentCount : 12;
  const coins = Math.max(10, Math.round(victimMass * 0.8));
  const bonusScore = Math.max(25, victimMass * 3);
  return { coins, bonusScore };
}

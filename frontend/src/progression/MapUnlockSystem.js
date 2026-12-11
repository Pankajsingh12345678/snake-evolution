import { ARENA_MAPS } from '@/data/maps';

export function canUnlockMap(mapId, playerState) {
  const map = ARENA_MAPS.find((m) => m.id === mapId);
  if (!map) return { ok: false, reason: 'Map not found' };
  if (playerState.unlockedMaps.includes(mapId)) {
    return { ok: false, reason: 'Already unlocked' };
  }
  if (playerState.coins < map.price) {
    return { ok: false, reason: `Need ${map.price - playerState.coins} more coins` };
  }
  return { ok: true, map };
}

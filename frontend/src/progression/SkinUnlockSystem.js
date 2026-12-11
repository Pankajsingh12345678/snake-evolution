import { INITIAL_SKINS } from '@/data/skins';

/**
 * Validates and processes skin unlock conditions.
 */
export function canUnlockSkin(skinId, playerState) {
  const skin = INITIAL_SKINS.find((s) => s.id === skinId);
  if (!skin) return { ok: false, reason: 'Skin not found' };
  if (playerState.unlockedSkins.includes(skinId)) {
    return { ok: false, reason: 'Already unlocked' };
  }
  if (playerState.coins < skin.price) {
    return { ok: false, reason: `Need ${skin.price - playerState.coins} more coins` };
  }
  return { ok: true, skin };
}

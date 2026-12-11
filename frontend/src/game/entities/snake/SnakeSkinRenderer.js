import { INITIAL_SKINS } from '@/data/skins';

export function hexToNumber(hex) {
  if (typeof hex === 'number') return hex;
  return parseInt(String(hex).replace('#', ''), 16);
}

export function getSkinById(skinId) {
  return INITIAL_SKINS.find((s) => s.id === skinId) || INITIAL_SKINS[0];
}

export function getSegmentHexColor(skin, segmentIndex) {
  const colors = skin?.bodyColors?.length
    ? skin.bodyColors
    : [skin?.primaryColor || '#ef2323', skin?.secondaryColor || '#c81414'];
  return colors[segmentIndex % colors.length];
}

/**
 * Converts a UI skin definition into Phaser numeric color properties
 * for SnakeEntity and FoodDropManager.
 */
export function toPhaserSkin(skin) {
  const resolved = skin || INITIAL_SKINS[0];
  return {
    id: resolved.id,
    name: resolved.name,
    primary: hexToNumber(resolved.headColor || resolved.primaryColor),
    secondary: hexToNumber(resolved.secondaryColor || resolved.bodyColors?.[1] || resolved.primaryColor),
    highlight: hexToNumber(resolved.highlightColor || '#ffffff'),
    bodyPalette: (resolved.bodyColors || [resolved.primaryColor, resolved.secondaryColor]).map(hexToNumber),
    eyeColor: hexToNumber(resolved.eyeColor || '#ffffff'),
    pupilColor: hexToNumber(resolved.pupilColor || '#0f172a'),
  };
}

export const ARENA_CONFIG = {
  worldWidth: 3200,
  worldHeight: 3200,
  boundaryMargin: 40,
  initialFoodCount: 200,
  initialVisibleFoodCount: 28,
  aiCount: 12,
  hudSyncIntervalMs: 100,
  objectiveTarget: 2200,
};

export const SNAKE_DEFAULTS = {
  initialSegments: 12,
  segmentRadius: 15,
  headRadius: 17.5,
  segmentSpacing: 15,
  trailStep: 4,
  baseSpeed: 215,
  boostSpeed: 375,
  turnSpeed: 4.8,
  maxBoostEnergy: 100,
  boostDrainPerSec: 32,
  boostRegenPerSec: 16,
  minBoostToActivate: 10,
};

export const FOOD_TYPES = [
  { id: 'burger', label: 'Burger', points: 12, mass: 1, weight: 18 },
  { id: 'pizza', label: 'Pizza', points: 15, mass: 1, weight: 16 },
  { id: 'donut', label: 'Donut', points: 10, mass: 1, weight: 18 },
  { id: 'watermelon', label: 'Watermelon', points: 14, mass: 1, weight: 14 },
  { id: 'cookie', label: 'Cookie', points: 8, mass: 1, weight: 16 },
  { id: 'kiwi', label: 'Kiwi', points: 10, mass: 1, weight: 12 },
  { id: 'cherries', label: 'Cherries', points: 12, mass: 1, weight: 14 },
  { id: 'cake', label: 'Cake', points: 25, mass: 2, weight: 8 },
];

export const AI_PERSONALITIES = [
  'Aggressive',
  'Defensive',
  'Food Hunter',
  'Survivor',
  'Trap Specialist',
];

export const AI_SKINS = [
  { name: 'Pink Stripe', primary: 0xf43f8e, secondary: 0x1e1b2e, highlight: 0xff99c8 },
  { name: 'Green Stripe', primary: 0x22c55e, secondary: 0xf8fafc, highlight: 0x86efac },
  { name: 'Sky Blue', primary: 0x38bdf8, secondary: 0x0284c7, highlight: 0xbae6fd },
  { name: 'Sunny Gold', primary: 0xfacc15, secondary: 0xea580c, highlight: 0xfef08a },
  { name: 'Royal Purple', primary: 0xa855f7, secondary: 0x6b21a8, highlight: 0xd8b4fe },
  { name: 'Tangerine', primary: 0xf97316, secondary: 0xc2410c, highlight: 0xfdba74 },
  { name: 'Cyber Mint', primary: 0x2dd4bf, secondary: 0x0f766e, highlight: 0x99f6e4 },
  { name: 'Crimson', primary: 0xef4444, secondary: 0x991b1b, highlight: 0xfca5a5 },
];

export const AI_NAMES = [
  'Bartolemo',
  'Lana_Snek',
  'Chauncey',
  'Vanny',
  'Allyn_M',
  'Gideon',
  'Kirbyt',
  'NeonFang',
  'Zapper',
  'Wiggler',
  'Mochi',
  'Blaze',
  'ViperX',
  'Noodle',
];

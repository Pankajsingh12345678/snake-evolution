import { GAME_MODES } from '@/constants/gameConstants';

export const GAME_MODE_CARDS = [
  {
    id: GAME_MODES.INFINITY,
    title: 'Infinity',
    description: 'Grow your snake and reach the maximum possible size.',
    gradientClass: 'from-[#9353f8] via-[#7c3aed] to-[#5b21b6]',
    borderClass: 'border-[#c4b5fd]',
    glowClass: 'shadow-[0_14px_34px_rgba(124,58,237,0.55)]',
    playable: false,
    statusLabel: 'Coming Soon',
  },
  {
    id: GAME_MODES.BATTLE_ROYALE,
    title: 'Battle Royale',
    description: 'Battle against multiple opponents. Only one survives.',
    gradientClass: 'from-[#f45bc5] via-[#d946ef] to-[#9333ea]',
    borderClass: 'border-[#f5d0fe]',
    glowClass: 'shadow-[0_14px_34px_rgba(217,70,239,0.55)]',
    playable: false,
    statusLabel: 'Coming Soon',
  },
  {
    id: GAME_MODES.ARENA,
    title: 'Arena',
    description: 'Fight against other snakes in the arena.',
    gradientClass: 'from-[#4fc3f7] via-[#2196f3] to-[#1565c0]',
    borderClass: 'border-[#bae6fd]',
    glowClass: 'shadow-[0_14px_34px_rgba(33,150,243,0.55)]',
    playable: true,
    statusLabel: 'Playable',
  },
];

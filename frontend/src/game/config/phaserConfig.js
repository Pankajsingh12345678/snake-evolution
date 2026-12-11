import * as Phaser from 'phaser';
import BootScene from '@/game/scenes/BootScene';
import ArenaScene from '@/game/scenes/ArenaScene';
import MultiplayerArenaScene from '@/game/scenes/MultiplayerArenaScene';

export function createPhaserConfig(parentElement, initialData = {}) {
  return {
    type: Phaser.AUTO,
    parent: parentElement,
    width: parentElement.clientWidth || window.innerWidth,
    height: parentElement.clientHeight || window.innerHeight,
    backgroundColor: initialData.floorColor || '#27284d',
    antialias: true,
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [BootScene, ArenaScene, MultiplayerArenaScene],
  };
}

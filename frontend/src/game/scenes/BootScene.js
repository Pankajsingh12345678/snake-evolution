import * as Phaser from 'phaser';
import { GAME_MODES } from '@/constants/gameConstants';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  create() {
    const initData = this.game.registry.get('arenaInitData') || {};
    if (initData.mode === GAME_MODES.MULTIPLAYER) {
      this.scene.start('MultiplayerArenaScene');
    } else {
      this.scene.start('ArenaScene');
    }
  }
}

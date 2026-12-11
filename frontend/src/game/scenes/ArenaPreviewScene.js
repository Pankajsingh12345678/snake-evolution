import * as Phaser from 'phaser';

/**
 * Milestone 1 Phaser 3 scene verifying WebGL/Canvas initialization,
 * responsive resize handling, and the irregular rounded-tile arena floor
 * inspired by the gameplay reference.
 */
export default class ArenaPreviewScene extends Phaser.Scene {
  constructor() {
    super({ key: 'ArenaPreviewScene' });
    this.graphics = null;
  }

  create() {
    this.graphics = this.add.graphics();
    this.drawTiledFloor();
    this.scale.on('resize', this.handleResize, this);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', this.handleResize, this);
    });
  }

  handleResize() {
    if (!this.scene.isActive()) return;
    this.drawTiledFloor();
  }

  drawTiledFloor() {
    if (!this.graphics) return;
    const width = this.scale.width;
    const height = this.scale.height;
    const g = this.graphics;

    g.clear();
    // Dark purple/indigo mortar base
    g.fillStyle(0x27284d, 1);
    g.fillRect(0, 0, width, height);

    const cellW = 108;
    const cellH = 76;
    const cols = Math.ceil(width / cellW) + 2;
    const rows = Math.ceil(height / cellH) + 2;

    for (let row = -1; row < rows; row += 1) {
      const rowOffset = (row % 2) * (cellW * 0.48);
      for (let col = -1; col < cols; col += 1) {
        // Deterministic slight irregularity per tile
        const hash = Math.abs(Math.sin(row * 12.9898 + col * 78.233) * 43758.5453);
        const jitterX = ((hash % 1) - 0.5) * 6;
        const jitterW = (((hash * 3.1) % 1) - 0.5) * 8;

        const x = col * cellW + rowOffset + jitterX;
        const y = row * cellH;
        const w = cellW - 8 + jitterW;
        const h = cellH - 8;

        // Soft dark shadow / groove
        g.fillStyle(0x1f2040, 0.85);
        g.fillRoundedRect(x + 2, y + 3, w, h, 18);

        // Main rounded rectangular tile
        const shade = (row + col) % 3 === 0 ? 0x3b3d6d : 0x363865;
        g.fillStyle(shade, 1);
        g.fillRoundedRect(x, y, w, h, 18);

        // Subtle dark outline and top highlight
        g.lineStyle(2, 0x242547, 0.8);
        g.strokeRoundedRect(x, y, w, h, 18);
        g.lineStyle(1.5, 0x4b4e87, 0.32);
        g.strokeRoundedRect(x + 2, y + 2, w - 4, h - 6, 15);
      }
    }
  }
}

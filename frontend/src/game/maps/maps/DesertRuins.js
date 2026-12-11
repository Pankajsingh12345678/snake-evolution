export const DesertRuinsMap = {
  id: 'desert-ruins',
  name: 'Desert Ruins',
  description: 'Golden sandy terrain with cracked earth, sandstone rocks, and ancient ruins.',
  price: 500,
  unlockedByDefault: false,
  unlockCondition: '500 Coins',
  baseColor: '#a67b3d',
  mortarColor: '#87612b',
  borderColor: 0xfde047,
  ambientTint: 'rgba(253, 224, 71, 0.06)',
  particleColor: 0xfef08a,
  particleCount: 34,
  decorationCount: 70,
  previewBg: 'from-[#c79850] via-[#a67b3d] to-[#785522]',

  drawGroundTile(ctx, w, h) {
    ctx.fillStyle = '#a67b3d';
    ctx.fillRect(0, 0, w, h);

    const patches = [
      { x: 100, y: 110, r: 105, c: 'rgba(130, 92, 42, 0.4)' },
      { x: 350, y: 190, r: 115, c: 'rgba(214, 168, 96, 0.3)' },
      { x: 200, y: 400, r: 100, c: 'rgba(120, 84, 36, 0.35)' },
    ];
    for (const p of patches) {
      const grad = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, p.r);
      grad.addColorStop(0, p.c);
      grad.addColorStop(1, 'rgba(166, 123, 61, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cracked dry earth lines
    ctx.strokeStyle = 'rgba(92, 62, 24, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(60, 90);
    ctx.lineTo(115, 130);
    ctx.lineTo(100, 185);
    ctx.moveTo(320, 260);
    ctx.lineTo(380, 300);
    ctx.lineTo(420, 275);
    ctx.stroke();
  },

  drawSpecialFeature(ctx, size) {
    // Ancient weathered sandstone ruin slab
    ctx.fillStyle = 'rgba(65, 42, 16, 0.38)';
    ctx.fillRect(14, 18, size - 22, size - 26);

    ctx.fillStyle = '#d4a96a';
    ctx.fillRect(10, 14, size - 22, size - 26);

    ctx.strokeStyle = '#785522';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 14, size - 22, size - 26);
    ctx.strokeRect(16, 20, size - 34, size - 38);
  },

  drawRock(ctx, size) {
    // Sandstone boulder
    ctx.fillStyle = 'rgba(65, 42, 16, 0.38)';
    ctx.beginPath();
    ctx.moveTo(14, 24);
    ctx.lineTo(size - 10, 22);
    ctx.lineTo(size - 8, size - 8);
    ctx.lineTo(16, size - 8);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#c99b57';
    ctx.beginPath();
    ctx.moveTo(10, 18);
    ctx.lineTo(size - 14, 16);
    ctx.lineTo(size - 12, size - 14);
    ctx.lineTo(14, size - 14);
    ctx.closePath();
    ctx.fill();
  },
};

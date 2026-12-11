export const MysticJungleMap = {
  id: 'mystic-jungle',
  name: 'Mystic Jungle',
  description: 'Lush emerald forest floor with mossy patches, leaves, and glowing mushrooms.',
  price: 350,
  unlockedByDefault: false,
  unlockCondition: '350 Coins',
  baseColor: '#1b4228',
  mortarColor: '#122e1b',
  borderColor: 0x4ade80,
  ambientTint: 'rgba(74, 222, 128, 0.07)',
  particleColor: 0xbef264,
  particleCount: 36,
  decorationCount: 75,
  previewBg: 'from-[#255c37] via-[#1b4228] to-[#102b19]',

  drawGroundTile(ctx, w, h) {
    ctx.fillStyle = '#1b4228';
    ctx.fillRect(0, 0, w, h);

    const patches = [
      { x: 100, y: 110, r: 100, c: 'rgba(42, 102, 58, 0.45)' },
      { x: 340, y: 180, r: 110, c: 'rgba(18, 48, 28, 0.45)' },
      { x: 200, y: 390, r: 105, c: 'rgba(52, 120, 68, 0.35)' },
    ];
    for (const p of patches) {
      const grad = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, p.r);
      grad.addColorStop(0, p.c);
      grad.addColorStop(1, 'rgba(27, 66, 40, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Scattered jungle leaves
    const leaves = [
      [60, 70, 0.4], [190, 120, -0.5], [380, 90, 0.9],
      [130, 290, 1.2], [310, 270, -0.3], [420, 410, 0.6],
      [90, 430, -0.8],
    ];
    for (const [lx, ly, rot] of leaves) {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot);
      ctx.fillStyle = 'rgba(74, 222, 128, 0.25)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  },

  drawSpecialFeature(ctx, size) {
    // Glowing mystic mushroom cluster
    ctx.fillStyle = 'rgba(10, 25, 15, 0.35)';
    ctx.beginPath();
    ctx.ellipse(size * 0.5, size * 0.7, 20, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stem
    ctx.fillStyle = '#dcfce7';
    ctx.fillRect(size * 0.44, size * 0.45, 10, 20);

    // Glowing cap
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.46, 18, Math.PI, 0);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#cffafe';
    ctx.beginPath();
    ctx.arc(size * 0.43, size * 0.38, 3.5, 0, Math.PI * 2);
    ctx.arc(size * 0.56, size * 0.4, 2.8, 0, Math.PI * 2);
    ctx.fill();
  },

  drawRock(ctx, size) {
    // Mossy stone
    ctx.fillStyle = 'rgba(10, 24, 14, 0.4)';
    ctx.beginPath();
    ctx.arc(size * 0.52, size * 0.55, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#335c40';
    ctx.beginPath();
    ctx.arc(size * 0.48, size * 0.48, 20, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.arc(size * 0.42, size * 0.4, 9, 0, Math.PI * 2);
    ctx.fill();
  },
};

export const CandyWorldMap = {
  id: 'candy-world',
  name: 'Candy World',
  description: 'Colourful pink & purple candy terrain with chocolate patches and sweets.',
  price: 450,
  unlockedByDefault: false,
  unlockCondition: '450 Coins',
  baseColor: '#8d3f85',
  mortarColor: '#6b2c65',
  borderColor: 0xf472b6,
  ambientTint: 'rgba(244, 114, 182, 0.08)',
  particleColor: 0xfbcfe8,
  particleCount: 36,
  decorationCount: 70,
  previewBg: 'from-[#c059b4] via-[#8d3f85] to-[#5e2458]',

  drawGroundTile(ctx, w, h) {
    ctx.fillStyle = '#8d3f85';
    ctx.fillRect(0, 0, w, h);

    // Chocolate & pastel frosting patches
    const patches = [
      { x: 110, y: 120, r: 95, c: 'rgba(110, 56, 38, 0.42)' },
      { x: 350, y: 200, r: 110, c: 'rgba(244, 114, 182, 0.25)' },
      { x: 200, y: 400, r: 100, c: 'rgba(167, 139, 250, 0.22)' },
    ];
    for (const p of patches) {
      const grad = ctx.createRadialGradient(p.x, p.y, 12, p.x, p.y, p.r);
      grad.addColorStop(0, p.c);
      grad.addColorStop(1, 'rgba(141, 63, 133, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pastel sugar sprinkles
    const sprinkles = [
      [70, 80, '#fde047', 0.5], [210, 95, '#38bdf8', -0.4], [390, 70, '#4ade80', 0.8],
      [140, 290, '#ffffff', 0.2], [320, 310, '#fb7185', -0.7], [430, 420, '#fde047', 1.1],
    ];
    for (const [sx, sy, col, rot] of sprinkles) {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(rot);
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.55;
      ctx.fillRect(-7, -2.5, 14, 5);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  },

  drawSpecialFeature(ctx, size) {
    // Swirled lollipop candy crystal
    ctx.fillStyle = 'rgba(40, 10, 35, 0.32)';
    ctx.beginPath();
    ctx.arc(size * 0.53, size * 0.55, 20, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.5, 19, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.5, 11, 0, Math.PI * 1.5);
    ctx.stroke();
  },

  drawRock(ctx, size) {
    // Pastel sugar crystal
    ctx.fillStyle = 'rgba(30, 10, 35, 0.35)';
    ctx.beginPath();
    ctx.arc(size * 0.52, size * 0.56, 17, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#a78bfa';
    ctx.beginPath();
    ctx.moveTo(size * 0.5, 10);
    ctx.lineTo(size - 12, size * 0.5);
    ctx.lineTo(size * 0.5, size - 10);
    ctx.lineTo(12, size * 0.5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.moveTo(size * 0.5, 10);
    ctx.lineTo(size - 12, size * 0.5);
    ctx.lineTo(size * 0.5, size * 0.5);
    ctx.closePath();
    ctx.fill();
  },
};

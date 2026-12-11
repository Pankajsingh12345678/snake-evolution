export const LavaKingdomMap = {
  id: 'lava-kingdom',
  name: 'Lava Kingdom',
  description: 'Dark volcanic basalt ground with molten lava cracks and ember sparks.',
  price: 250,
  unlockedByDefault: false,
  unlockCondition: '250 Coins',
  baseColor: '#211314',
  mortarColor: '#170c0d',
  borderColor: 0xf97316,
  ambientTint: 'rgba(249, 115, 22, 0.08)',
  particleColor: 0xfb923c,
  particleCount: 44,
  decorationCount: 70,
  previewBg: 'from-[#3d1814] via-[#241213] to-[#140a0a]',

  drawGroundTile(ctx, w, h) {
    ctx.fillStyle = '#211314';
    ctx.fillRect(0, 0, w, h);

    const patches = [
      { x: 110, y: 120, r: 100, c: 'rgba(65, 24, 18, 0.5)' },
      { x: 340, y: 200, r: 115, c: 'rgba(20, 10, 12, 0.55)' },
      { x: 180, y: 390, r: 95, c: 'rgba(85, 28, 16, 0.35)' },
    ];
    for (const p of patches) {
      const grad = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, p.r);
      grad.addColorStop(0, p.c);
      grad.addColorStop(1, 'rgba(33, 19, 20, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Basalt stone chips
    const chips = [
      [55, 70, 28, 20], [220, 100, 36, 22], [385, 85, 30, 18],
      [115, 280, 34, 24], [320, 310, 28, 20], [440, 420, 30, 22],
      [85, 430, 32, 20],
    ];
    for (const [px, py, pw, ph] of chips) {
      ctx.fillStyle = 'rgba(10, 5, 6, 0.45)';
      ctx.fillRect(px + 2, py + 3, pw, ph);
      ctx.fillStyle = 'rgba(58, 34, 34, 0.65)';
      ctx.fillRect(px, py, pw, ph);
    }
  },

  drawSpecialFeature(ctx, size) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const drawLava = (lw, color, blur) => {
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = blur;
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(size * 0.15, size * 0.32);
      ctx.lineTo(size * 0.45, size * 0.5);
      ctx.lineTo(size * 0.85, size * 0.42);
      ctx.moveTo(size * 0.45, size * 0.5);
      ctx.lineTo(size * 0.62, size * 0.82);
      ctx.stroke();
    };

    drawLava(10, 'rgba(239, 68, 68, 0.42)', 16);
    drawLava(5, '#f97316', 6);
    drawLava(2, '#fde047', 0);
    ctx.restore();
  },

  drawRock(ctx, size) {
    ctx.fillStyle = 'rgba(8, 4, 4, 0.5)';
    ctx.beginPath();
    ctx.moveTo(14, 24);
    ctx.lineTo(size - 8, 20);
    ctx.lineTo(size - 6, size - 8);
    ctx.lineTo(16, size - 6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#3b2424';
    ctx.beginPath();
    ctx.moveTo(10, 18);
    ctx.lineTo(size - 12, 14);
    ctx.lineTo(size - 10, size - 14);
    ctx.lineTo(14, size - 12);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(249, 115, 22, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  },
};

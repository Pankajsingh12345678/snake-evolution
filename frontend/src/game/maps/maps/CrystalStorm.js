export const CrystalStormMap = {
  id: 'crystal-storm',
  name: 'Crystal Storm',
  description: 'Blue & purple rocky terrain with angular stones and glowing yellow energy cracks.',
  price: 0,
  unlockedByDefault: true,
  unlockCondition: 'Free Starter Arena',
  baseColor: '#374285',
  mortarColor: '#2a336b',
  borderColor: 0xfacc15,
  ambientTint: 'rgba(56, 189, 248, 0.08)',
  particleColor: 0xfef08a,
  particleCount: 38,
  decorationCount: 75,
  previewBg: 'from-[#4452a1] via-[#374285] to-[#262e63]',

  drawGroundTile(ctx, w, h) {
    ctx.fillStyle = '#374285';
    ctx.fillRect(0, 0, w, h);

    // Soft rocky tonal patches
    const patches = [
      { x: 90, y: 110, r: 95, c: 'rgba(42, 51, 107, 0.45)' },
      { x: 330, y: 180, r: 120, c: 'rgba(72, 86, 160, 0.25)' },
      { x: 210, y: 390, r: 110, c: 'rgba(38, 45, 95, 0.4)' },
      { x: 420, y: 420, r: 85, c: 'rgba(78, 92, 170, 0.22)' },
    ];
    for (const p of patches) {
      const grad = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, p.r);
      grad.addColorStop(0, p.c);
      grad.addColorStop(1, 'rgba(55, 66, 133, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle scattered angular pebbles baked into terrain
    const pebbles = [
      [48, 60, 26, 18], [180, 95, 34, 22], [390, 70, 28, 20],
      [120, 270, 38, 24], [300, 290, 24, 18], [450, 250, 32, 22],
      [70, 440, 30, 20], [260, 455, 36, 24], [410, 470, 26, 16],
    ];
    for (const [px, py, pw, ph] of pebbles) {
      ctx.fillStyle = 'rgba(20, 26, 62, 0.28)';
      ctx.beginPath();
      ctx.moveTo(px + 2, py + 4);
      ctx.lineTo(px + pw, py + 8);
      ctx.lineTo(px + pw - 5, py + ph + 4);
      ctx.lineTo(px + 4, py + ph + 2);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(84, 98, 178, 0.38)';
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + pw - 2, py + 4);
      ctx.lineTo(px + pw - 7, py + ph);
      ctx.lineTo(px + 2, py + ph - 2);
      ctx.closePath();
      ctx.fill();
    }
  },

  drawSpecialFeature(ctx, size) {
    // Glowing yellow branching energy crack
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const drawBranch = (lw, color, blur) => {
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = blur;
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(size * 0.2, size * 0.25);
      ctx.lineTo(size * 0.46, size * 0.44);
      ctx.lineTo(size * 0.56, size * 0.62);
      ctx.lineTo(size * 0.82, size * 0.78);
      ctx.moveTo(size * 0.46, size * 0.44);
      ctx.lineTo(size * 0.76, size * 0.28);
      ctx.moveTo(size * 0.56, size * 0.62);
      ctx.lineTo(size * 0.28, size * 0.8);
      ctx.stroke();
    };

    drawBranch(9, 'rgba(250, 204, 21, 0.35)', 14);
    drawBranch(4.5, '#fde047', 6);
    drawBranch(2, '#fef9c3', 0);
    ctx.restore();
  },

  drawRock(ctx, size) {
    // Angular faceted blue-purple stone + small cyan crystal
    ctx.fillStyle = 'rgba(15, 20, 48, 0.38)';
    ctx.beginPath();
    ctx.moveTo(14, 24);
    ctx.lineTo(size - 10, 20);
    ctx.lineTo(size - 6, size - 8);
    ctx.lineTo(18, size - 6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#5362b5';
    ctx.beginPath();
    ctx.moveTo(10, 18);
    ctx.lineTo(size - 14, 14);
    ctx.lineTo(size - 10, size - 14);
    ctx.lineTo(14, size - 12);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(165, 180, 252, 0.32)';
    ctx.beginPath();
    ctx.moveTo(10, 18);
    ctx.lineTo(size - 14, 14);
    ctx.lineTo(size * 0.52, size * 0.48);
    ctx.closePath();
    ctx.fill();
  },
};

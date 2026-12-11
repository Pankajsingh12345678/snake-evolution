export const CosmicPlanetMap = {
  id: 'cosmic-planet',
  name: 'Cosmic Planet',
  description: 'Deep purple & navy alien terrain with glowing blue craters and cosmic stars.',
  price: 600,
  unlockedByDefault: false,
  unlockCondition: '600 Coins',
  baseColor: '#16143b',
  mortarColor: '#0e0c29',
  borderColor: 0x38bdf8,
  ambientTint: 'rgba(56, 189, 248, 0.08)',
  particleColor: 0x7dd3fc,
  particleCount: 48,
  decorationCount: 72,
  previewBg: 'from-[#282266] via-[#16143b] to-[#0b0a21]',

  drawGroundTile(ctx, w, h) {
    ctx.fillStyle = '#16143b';
    ctx.fillRect(0, 0, w, h);

    const patches = [
      { x: 120, y: 120, r: 105, c: 'rgba(56, 189, 248, 0.14)' },
      { x: 350, y: 210, r: 115, c: 'rgba(139, 92, 246, 0.16)' },
      { x: 190, y: 400, r: 95, c: 'rgba(12, 10, 36, 0.55)' },
    ];
    for (const p of patches) {
      const grad = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, p.r);
      grad.addColorStop(0, p.c);
      grad.addColorStop(1, 'rgba(22, 20, 59, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant cosmic stars
    ctx.fillStyle = 'rgba(224, 242, 254, 0.65)';
    const stars = [
      [40, 50], [165, 85], [290, 40], [430, 110],
      [95, 210], [240, 260], [390, 290], [470, 220],
      [60, 390], [210, 440], [340, 460], [460, 430],
    ];
    for (const [sx, sy] of stars) {
      ctx.beginPath();
      ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  drawSpecialFeature(ctx, size) {
    // Glowing blue alien crater
    ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.5, 28, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0b0a21';
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.5, 20, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  },

  drawRock(ctx, size) {
    // Glowing cyan alien crystal
    ctx.fillStyle = 'rgba(5, 8, 25, 0.45)';
    ctx.beginPath();
    ctx.arc(size * 0.52, size * 0.55, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(size * 0.5, 8);
    ctx.lineTo(size - 14, size * 0.48);
    ctx.lineTo(size * 0.5, size - 10);
    ctx.lineTo(14, size * 0.48);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.moveTo(size * 0.5, 8);
    ctx.lineTo(size - 14, size * 0.48);
    ctx.lineTo(size * 0.5, size * 0.5);
    ctx.closePath();
    ctx.fill();
  },
};

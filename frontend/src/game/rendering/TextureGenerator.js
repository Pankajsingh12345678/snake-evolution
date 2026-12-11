/**
 * Generates crisp, original, shaded Phaser textures for the tiled arena floor
 * and all colorful food items without external image dependencies.
 */
export function generateGameTextures(scene) {
  generateTileTexture(scene);
  generateBurgerTexture(scene);
  generatePizzaTexture(scene);
  generateDonutTexture(scene);
  generateWatermelonTexture(scene);
  generateCookieTexture(scene);
  generateKiwiTexture(scene);
  generateCherriesTexture(scene);
  generateCakeTexture(scene);
}

function createCanvasTex(scene, key, width, height, drawFn) {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, width, height);
  const ctx = tex.getContext();
  drawFn(ctx, width, height);
  tex.refresh();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function generateTileTexture(scene) {
  createCanvasTex(scene, 'arena-tiles', 432, 304, (ctx, w, h) => {
    ctx.fillStyle = '#27284d';
    ctx.fillRect(0, 0, w, h);

    const cellW = 108;
    const cellH = 76;
    const rows = 4;
    const cols = 4;

    for (let row = -1; row <= rows; row += 1) {
      const rowOffset = ((row % 2) + 2) % 2 === 1 ? cellW * 0.5 : 0;
      for (let col = -1; col <= cols; col += 1) {
        const x = col * cellW + rowOffset + 3;
        const y = row * cellH + 3;
        const tw = cellW - 8;
        const th = cellH - 8;

        // Shadow groove
        ctx.fillStyle = '#1e1f3d';
        roundRect(ctx, x + 2, y + 3, tw, th, 16);
        ctx.fill();

        // Main tile body
        ctx.fillStyle = (row + col) % 2 === 0 ? '#383a68' : '#333560';
        roundRect(ctx, x, y, tw, th, 16);
        ctx.fill();

        // Dark outline
        ctx.strokeStyle = '#232446';
        ctx.lineWidth = 2;
        roundRect(ctx, x, y, tw, th, 16);
        ctx.stroke();

        // Subtle inner highlight
        ctx.strokeStyle = 'rgba(110, 114, 180, 0.25)';
        ctx.lineWidth = 1.5;
        roundRect(ctx, x + 2, y + 2, tw - 4, th - 6, 13);
        ctx.stroke();
      }
    }
  });
}

function generateBurgerTexture(scene) {
  createCanvasTex(scene, 'food-burger', 52, 52, (ctx) => {
    // Drop shadow
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(26, 44, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bottom bun
    ctx.fillStyle = '#d97706';
    roundRect(ctx, 10, 32, 32, 10, 5);
    ctx.fill();

    // Patty
    ctx.fillStyle = '#78350f';
    roundRect(ctx, 8, 25, 36, 8, 4);
    ctx.fill();

    // Cheese
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(9, 25);
    ctx.lineTo(43, 25);
    ctx.lineTo(36, 31);
    ctx.lineTo(26, 27);
    ctx.lineTo(15, 31);
    ctx.closePath();
    ctx.fill();

    // Lettuce
    ctx.fillStyle = '#4ade80';
    roundRect(ctx, 8, 20, 36, 6, 3);
    ctx.fill();

    // Top bun
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(26, 22, 17, Math.PI, 0);
    ctx.closePath();
    ctx.fill();

    // Sesame seeds
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(18, 12, 3, 2);
    ctx.fillRect(27, 10, 3, 2);
    ctx.fillRect(33, 14, 3, 2);
  });
}

function generatePizzaTexture(scene) {
  createCanvasTex(scene, 'food-pizza', 52, 52, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(26, 44, 15, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cheese slice
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(26, 44);
    ctx.lineTo(8, 12);
    ctx.lineTo(44, 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Crust
    ctx.fillStyle = '#d97706';
    roundRect(ctx, 6, 8, 40, 8, 4);
    ctx.fill();

    // Pepperoni
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(20, 22, 4, 0, Math.PI * 2);
    ctx.arc(31, 21, 3.8, 0, Math.PI * 2);
    ctx.arc(25, 31, 3.5, 0, Math.PI * 2);
    ctx.fill();
  });
}

function generateDonutTexture(scene) {
  createCanvasTex(scene, 'food-donut', 52, 52, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(26, 43, 17, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dough
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.arc(26, 26, 18, 0, Math.PI * 2);
    ctx.fill();

    // Pink frosting
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.arc(26, 24, 16, 0, Math.PI * 2);
    ctx.fill();

    // Hole
    ctx.fillStyle = '#27284d';
    ctx.beginPath();
    ctx.arc(26, 25, 6, 0, Math.PI * 2);
    ctx.fill();

    // Sprinkles
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(16, 17, 4, 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(31, 16, 4, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(34, 29, 4, 2);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(15, 29, 4, 2);
  });
}

function generateWatermelonTexture(scene) {
  createCanvasTex(scene, 'food-watermelon', 52, 52, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(26, 43, 16, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Green rind
    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.moveTo(26, 10);
    ctx.lineTo(44, 38);
    ctx.quadraticCurveTo(26, 46, 8, 38);
    ctx.closePath();
    ctx.fill();

    // Red flesh
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(26, 12);
    ctx.lineTo(40, 34);
    ctx.quadraticCurveTo(26, 40, 12, 34);
    ctx.closePath();
    ctx.fill();

    // Seeds
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(21, 28, 1.8, 0, Math.PI * 2);
    ctx.arc(26, 24, 1.8, 0, Math.PI * 2);
    ctx.arc(31, 28, 1.8, 0, Math.PI * 2);
    ctx.fill();
  });
}

function generateCookieTexture(scene) {
  createCanvasTex(scene, 'food-cookie', 52, 52, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(26, 43, 16, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.arc(26, 25, 17, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(25, 24, 14, 0, Math.PI * 2);
    ctx.fill();

    // Chocolate chips
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.arc(19, 19, 2.8, 0, Math.PI * 2);
    ctx.arc(31, 18, 2.5, 0, Math.PI * 2);
    ctx.arc(25, 26, 3, 0, Math.PI * 2);
    ctx.arc(18, 30, 2.4, 0, Math.PI * 2);
    ctx.arc(32, 31, 2.7, 0, Math.PI * 2);
    ctx.fill();
  });
}

function generateKiwiTexture(scene) {
  createCanvasTex(scene, 'food-kiwi', 52, 52, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(26, 43, 15, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.arc(26, 25, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#84cc16';
    ctx.beginPath();
    ctx.arc(26, 25, 13, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ecfccb';
    ctx.beginPath();
    ctx.arc(26, 25, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1e293b';
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(26 + Math.cos(a) * 8, 25 + Math.sin(a) * 8, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function generateCherriesTexture(scene) {
  createCanvasTex(scene, 'food-cherries', 52, 52, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(26, 44, 16, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stems
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(18, 30);
    ctx.quadraticCurveTo(22, 16, 28, 10);
    ctx.moveTo(34, 32);
    ctx.quadraticCurveTo(32, 18, 28, 10);
    ctx.stroke();

    // Leaf
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.ellipse(33, 11, 6, 3, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // Cherries
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(17, 33, 9, 0, Math.PI * 2);
    ctx.arc(33, 34, 9, 0, Math.PI * 2);
    ctx.fill();

    // Glossy highlights
    ctx.fillStyle = '#fca5a5';
    ctx.beginPath();
    ctx.arc(14, 30, 2.5, 0, Math.PI * 2);
    ctx.arc(30, 31, 2.5, 0, Math.PI * 2);
    ctx.fill();
  });
}

function generateCakeTexture(scene) {
  createCanvasTex(scene, 'food-cake', 52, 52, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(26, 44, 17, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sponge base
    ctx.fillStyle = '#fbbf24';
    roundRect(ctx, 11, 22, 30, 18, 4);
    ctx.fill();

    // Cream stripe
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(11, 29, 30, 4);

    // Top frosting
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, 10, 18, 32, 7, 3);
    ctx.fill();

    // Strawberry on top
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(26, 15, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(24, 9, 4, 3);
  });
}

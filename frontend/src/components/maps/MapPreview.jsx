'use client';

import { useEffect, useRef } from 'react';

/**
 * Renders a live miniature preview of the map's actual procedural terrain,
 * stones, and special features (cracks, craters, mushrooms, sweets, ruins).
 */
export default function MapPreview({ map }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !map) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    // 1. Draw scaled ground terrain
    ctx.save();
    ctx.scale(w / 512, h / 512);
    map.drawGroundTile(ctx, 512, 512);
    ctx.restore();

    // 2. Draw a couple of rocks
    ctx.save();
    ctx.translate(22, 18);
    ctx.scale(0.55, 0.55);
    map.drawRock(ctx, 68);
    ctx.restore();

    ctx.save();
    ctx.translate(158, 56);
    ctx.scale(0.5, 0.5);
    map.drawRock(ctx, 68);
    ctx.restore();

    // 3. Draw signature special feature (yellow crack, lava fissure, mushroom, crater, etc.)
    ctx.save();
    ctx.translate(78, 18);
    ctx.scale(0.68, 0.68);
    map.drawSpecialFeature(ctx, 112);
    ctx.restore();
  }, [map]);

  return (
    <canvas
      ref={canvasRef}
      width={220}
      height={110}
      className="h-full w-full object-cover"
    />
  );
}

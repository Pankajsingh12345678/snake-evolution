'use client';

import { useEffect, useRef } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { usePlayerStore } from '@/store/usePlayerStore';
import { useHudStore } from '@/store/useHudStore';
import { getMapById } from '@/game/maps/MapConfig';
import GameplayHUD from '@/components/hud/GameplayHUD';

export default function PhaserGameCanvas() {
  const containerRef = useRef(null);
  const selectedMode = useGameStore((s) => s.selectedMode);
  const selectedMapId = usePlayerStore((s) => s.selectedMapId);
  const restartCounter = useHudStore((s) => s.restartCounter);
  const resetHud = useHudStore((s) => s.resetHud);

  useEffect(() => {
    resetHud();
  }, [resetHud]);

  useEffect(() => {
    let game = null;
    let cancelled = false;

    async function initPhaser() {
      if (!containerRef.current) return;
      await import('phaser');
      const Phaser = window.Phaser || (await import('phaser'));
      const { createPhaserConfig } = await import('@/game/config/phaserConfig');

      if (cancelled || !containerRef.current) return;

      const mapConfig = getMapById(selectedMapId);

      const config = createPhaserConfig(containerRef.current, {
        floorColor: mapConfig.baseColor,
      });

      game = new Phaser.Game(config);
      game.registry.set('arenaInitData', {
        mode: selectedMode,
        mapId: mapConfig.id,
      });
    }

    initPhaser();

    return () => {
      cancelled = true;
      if (game) {
        game.destroy(true);
        game = null;
      }
    };
  }, [selectedMapId, selectedMode, restartCounter]);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#27284d] select-none touch-none">
      <div ref={containerRef} className="h-full w-full" />
      <GameplayHUD />
    </div>
  );
}

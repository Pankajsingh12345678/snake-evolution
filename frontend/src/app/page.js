'use client';

import { useGameStore } from '@/store/useGameStore';
import { SCREENS } from '@/constants/gameConstants';
import HomeScreen from '@/components/home/HomeScreen';
import PhaserGameCanvas from '@/components/common/PhaserGameCanvas';

export default function HomePage() {
  const currentScreen = useGameStore((s) => s.currentScreen);

  if (currentScreen === SCREENS.GAMEPLAY) {
    return <PhaserGameCanvas />;
  }

  return <HomeScreen />;
}

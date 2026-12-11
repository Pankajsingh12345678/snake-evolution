import { CrystalStormMap } from './maps/CrystalStorm';
import { LavaKingdomMap } from './maps/LavaKingdom';
import { MysticJungleMap } from './maps/MysticJungle';
import { CandyWorldMap } from './maps/CandyWorld';
import { CosmicPlanetMap } from './maps/CosmicPlanet';
import { DesertRuinsMap } from './maps/DesertRuins';

export const ALL_MAPS = [
  CrystalStormMap,
  LavaKingdomMap,
  MysticJungleMap,
  CandyWorldMap,
  CosmicPlanetMap,
  DesertRuinsMap,
];

export function getMapById(mapId) {
  return ALL_MAPS.find((m) => m.id === mapId) || CrystalStormMap;
}

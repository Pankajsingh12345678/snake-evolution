import { getMapById } from './MapConfig';
import { MapRenderer } from './MapRenderer';

/**
 * Orchestrates loading, rendering, updating, and cleaning up the active arena map.
 */
export class MapManager {
  constructor(scene, mapId) {
    this.scene = scene;
    this.mapConfig = getMapById(mapId);
    this.renderer = new MapRenderer(scene, this.mapConfig);
  }

  build() {
    this.renderer.render();
  }

  update(time, dt) {
    this.renderer.update(time, dt);
  }

  destroy() {
    this.renderer.destroy();
  }
}

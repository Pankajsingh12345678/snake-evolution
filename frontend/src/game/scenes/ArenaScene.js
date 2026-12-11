import * as Phaser from 'phaser';
import { ARENA_CONFIG, SNAKE_DEFAULTS } from '@/game/config/arenaConfig';
import { generateGameTextures } from '@/game/rendering/TextureGenerator';
import { SnakeEntity } from '@/game/entities/snake/SnakeEntity';
import { getSkinById, toPhaserSkin } from '@/game/entities/snake/SnakeSkinRenderer';
import { FoodManager } from '@/game/entities/food/FoodManager';
import { FoodDropManager } from '@/game/entities/food/FoodDropManager';
import { FoodHistoryManager } from '@/game/entities/food/FoodHistoryManager';
import { AIController } from '@/game/entities/ai/AIController';
import { CollisionSystem } from '@/game/systems/collision/CollisionSystem';
import { EliminationSystem } from '@/game/systems/collision/EliminationSystem';
import { MapManager } from '@/game/maps/MapManager';
import { ModeTaskManager } from '@/game/systems/tasks/ModeTaskManager';
import { useHudStore } from '@/store/useHudStore';
import { usePlayerStore } from '@/store/usePlayerStore';
import { useGameStore } from '@/store/useGameStore';
import { GAME_MODES } from '@/constants/gameConstants';

export default class ArenaScene extends Phaser.Scene {
  constructor() {
    super({ key: 'ArenaScene' });
    this.player = null;
    this.foodManager = null;
    this.aiController = null;
    this.collisionSystem = null;
    this.cameraTarget = null;
    this.mapManager = null;
    this.keys = null;
    this.hudTimerMs = 0;
    this.mouseActive = false;
    this.keyboardAngle = null;
    this.touchInput = { angle: null, boosting: false };
    this.hasEnded = false;
    this.mode = GAME_MODES.ARENA;
    this.safeMargin = ARENA_CONFIG.boundaryMargin;
    this.zoneGraphics = null;
  }

  create() {
    this.hasEnded = false;
    this.hudTimerMs = 0;
    this.mode = useGameStore.getState().selectedMode || GAME_MODES.ARENA;
    this.safeMargin = ARENA_CONFIG.boundaryMargin;

    // 1. Generate procedural food & floor textures
    generateGameTextures(this);

    // 2. World bounds & selected map environment (terrain, rocks, cracks, particles, border)
    const { worldWidth, worldHeight } = ARENA_CONFIG;
    this.cameras.main.setBounds(0, 0, worldWidth, worldHeight);

    const playerState = usePlayerStore.getState();
    this.mapManager = new MapManager(this, playerState.selectedMapId);
    this.mapManager.build();

    // 3. Spawn Player Snake near center of the arena with equipped skin
    const startX = worldWidth * 0.5;
    const startY = worldHeight * 0.5;
    const initialSegments = playerState.startBiggerBoost
      ? SNAKE_DEFAULTS.initialSegments + 6
      : SNAKE_DEFAULTS.initialSegments;
    const equippedSkin = getSkinById(playerState.selectedSkinId);

    this.player = new SnakeEntity(this, {
      id: 'player',
      name: 'Player 1',
      isPlayer: true,
      x: startX,
      y: startY,
      angle: -0.35,
      initialSegments,
      maxSegments: this.mode === GAME_MODES.INFINITY ? 320 : 180,
      skin: toPhaserSkin(equippedSkin),
    });
    this.playerUiColor = equippedSkin.headColor || equippedSkin.primaryColor;

    // Invisible camera anchor smoothed to player's head
    this.cameraTarget = this.add.zone(startX, startY, 10, 10);
    this.cameras.main.startFollow(this.cameraTarget, true, 0.16, 0.16);
    this.cameras.main.setZoom(1);

    // 4. Spawn Food & AI Snakes
    this.foodHistoryManager = new FoodHistoryManager();
    this.foodManager = new FoodManager(this, this.foodHistoryManager);
    this.foodManager.spawnInitialFood(startX, startY);
    this.foodDropManager = new FoodDropManager(this, this.foodManager, this.foodHistoryManager);
    this.eliminationSystem = new EliminationSystem(this, this.foodDropManager);

    this.aiController = new AIController(this);
    const aiCount = this.mode === GAME_MODES.BATTLE_ROYALE ? 15 : ARENA_CONFIG.aiCount;
    this.aiController.spawnAISnakes(startX, startY, aiCount);

    if (this.mode === GAME_MODES.BATTLE_ROYALE) {
      this.zoneGraphics = this.add.graphics().setDepth(4);
    }

    this.modeTaskManager = new ModeTaskManager(this.mode);
    this.collisionSystem = new CollisionSystem();

    // 5. Desktop Controls (Mouse, WASD, Arrows, Space, Escape)
    this.keys = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      arrowUp: Phaser.Input.Keyboard.KeyCodes.UP,
      arrowDown: Phaser.Input.Keyboard.KeyCodes.DOWN,
      arrowLeft: Phaser.Input.Keyboard.KeyCodes.LEFT,
      arrowRight: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      space: Phaser.Input.Keyboard.KeyCodes.SPACE,
      esc: Phaser.Input.Keyboard.KeyCodes.ESC,
      p: Phaser.Input.Keyboard.KeyCodes.P,
    });

    this.input.on('pointermove', () => {
      this.mouseActive = true;
    });

    this.keys.esc.on('down', () => {
      if (!this.hasEnded) useHudStore.getState().togglePaused();
    });
    this.keys.p.on('down', () => {
      if (!this.hasEnded) useHudStore.getState().togglePaused();
    });

    // Bridge for mobile touch controls
    window.__snakeTouchInput = (angle, boosting) => {
      this.touchInput.angle = angle;
      this.touchInput.boosting = boosting;
    };

    // Publish initial HUD snapshot immediately
    this._publishHud();

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this._cleanup, this);
    this.events.once(Phaser.Scenes.Events.DESTROY, this._cleanup, this);
  }

  update(time, delta) {
    const hudState = useHudStore.getState();
    if (hudState.isPaused || hudState.isGameOver || this.hasEnded) {
      return;
    }

    const dt = Math.min(delta / 1000, 0.05);

    // 1. Read Player Steering & Boost
    if (this.player && this.player.alive) {
      const { targetAngle, wantsBoost } = this._readPlayerInput();
      if (targetAngle !== null) {
        this.player.setTargetAngle(targetAngle);
      }
      this.player.update(dt, wantsBoost);

      // Update camera anchor & growth-based zoom
      this.cameraTarget.setPosition(this.player.x, this.player.y);
      const extraSegs = Math.max(0, this.player.segmentCount - SNAKE_DEFAULTS.initialSegments);
      const desiredZoom = Math.max(0.68, 1 - extraSegs * 0.0035);
      this.cameras.main.setZoom(
        Phaser.Math.Linear(this.cameras.main.zoom, desiredZoom, 0.05)
      );
    }

    // 2. Update AI Snakes
    const allSnakes = this._getActiveSnakes();
    this.aiController.update(dt, this.foodManager, this.collisionSystem, allSnakes);

    // 3. Animate Food & Map Ambient Particles
    this.foodManager.update(time);
    if (this.mapManager) {
      this.mapManager.update(time, dt);
    }

    // 4. Collisions & Eliminations (with shrinking safe zone in Battle Royale)
    if (this.mode === GAME_MODES.BATTLE_ROYALE) {
      const maxMargin = ARENA_CONFIG.worldWidth * 0.34;
      this.safeMargin = Math.min(maxMargin, this.safeMargin + 9 * dt);
      if (this.zoneGraphics) {
        this.zoneGraphics.clear();
        this.zoneGraphics.lineStyle(6, 0xec4899, 0.9);
        this.zoneGraphics.strokeRect(
          this.safeMargin,
          this.safeMargin,
          ARENA_CONFIG.worldWidth - this.safeMargin * 2,
          ARENA_CONFIG.worldHeight - this.safeMargin * 2
        );
      }
    }

    this.collisionSystem.update(
      allSnakes,
      this.foodManager,
      (victim, killer) => {
        this._handleElimination(victim, killer);
      },
      this.mode === GAME_MODES.BATTLE_ROYALE ? this.safeMargin : null
    );

    // Check Battle Royale Victory
    if (
      this.mode === GAME_MODES.BATTLE_ROYALE &&
      !this.hasEnded &&
      this.player &&
      this.player.alive &&
      this._getActiveSnakes().length === 1
    ) {
      this.hasEnded = true;
      const coinsEarned = Math.max(150, Math.floor(this.player.score / 10) + (this.player.bonusCoins || 0) + 150);
      usePlayerStore.getState().recordMatchEnd({
        score: this.player.score,
        eliminations: this.player.eliminations,
        coinsEarned,
      });
      useHudStore.getState().setGameOver({
        isVictory: true,
        score: this.player.score,
        eliminations: this.player.eliminations,
        foodCollected: this.player.foodCollected,
        coinsEarned,
      });
    }

    // 5. Throttled HUD sync (~10 Hz)
    this.hudTimerMs += delta;
    if (this.hudTimerMs >= ARENA_CONFIG.hudSyncIntervalMs) {
      this.hudTimerMs = 0;
      this._publishHud();
    }
  }

  _readPlayerInput() {
    // Touch joystick takes priority when active
    if (this.touchInput.angle !== null) {
      return {
        targetAngle: this.touchInput.angle,
        wantsBoost: Boolean(this.touchInput.boosting),
      };
    }

    let kx = 0;
    let ky = 0;
    if (this.keys.left.isDown || this.keys.arrowLeft.isDown) kx -= 1;
    if (this.keys.right.isDown || this.keys.arrowRight.isDown) kx += 1;
    if (this.keys.up.isDown || this.keys.arrowUp.isDown) ky -= 1;
    if (this.keys.down.isDown || this.keys.arrowDown.isDown) ky += 1;

    let targetAngle = null;
    if (kx !== 0 || ky !== 0) {
      this.mouseActive = false;
      targetAngle = Math.atan2(ky, kx);
    } else if (this.mouseActive) {
      const pointer = this.input.activePointer;
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const dx = worldPt.x - this.player.x;
      const dy = worldPt.y - this.player.y;
      if (dx * dx + dy * dy > 100) {
        targetAngle = Math.atan2(dy, dx);
      }
    }

    const pointerBoost = this.input.activePointer.isDown && !this.touchInput.angle;
    const wantsBoost = this.keys.space.isDown || pointerBoost;

    return { targetAngle, wantsBoost };
  }

  _getActiveSnakes() {
    const list = [];
    if (this.player && this.player.alive) list.push(this.player);
    for (let i = 0; i < this.aiController.aiSnakes.length; i += 1) {
      const ai = this.aiController.aiSnakes[i];
      if (ai.alive) list.push(ai);
    }
    return list;
  }

  _handleElimination(victim, killer, reason = 'body') {
    if (!victim || !victim.alive) return;

    this.eliminationSystem.eliminate(victim, killer, reason, () => {
      if (this.hasEnded) return;
      this.hasEnded = true;
      const coinsEarned = Math.max(
        5,
        Math.floor(victim.score / 15) + (victim.bonusCoins || 0)
      );
      usePlayerStore.getState().recordMatchEnd({
        score: victim.score,
        eliminations: victim.eliminations,
        coinsEarned,
      });
      useHudStore.getState().setGameOver({
        score: victim.score,
        eliminations: victim.eliminations,
        foodCollected: victim.foodCollected,
        coinsEarned,
      });
    });

    // Infinity mode respawns eliminated AI snakes so growth never ends
    if (!victim.isPlayer && this.mode === GAME_MODES.INFINITY && this.aiController) {
      this.time.delayedCall(1400, () => {
        if (!this.hasEnded && this.aiController) {
          this.aiController.respawnOneAI(this.safeMargin);
        }
      });
    }
  }

  _publishHud() {
    if (!this.player) return;

    const allSnakes = this._getActiveSnakes();
    const sorted = [...allSnakes].sort((a, b) => b.score - a.score);
    const playerRank = Math.max(1, sorted.findIndex((s) => s.isPlayer) + 1);

    const leaderboard = sorted.slice(0, 8).map((s, idx) => ({
      id: s.id,
      rank: idx + 1,
      name: s.name,
      score: s.score,
      isPlayer: s.isPlayer,
      color: `#${(s.skin?.primary ?? 0xef2323).toString(16).padStart(6, '0')}`,
    }));

    const ais = [];
    for (let i = 0; i < this.aiController.aiSnakes.length; i += 1) {
      const ai = this.aiController.aiSnakes[i];
      if (ai.alive) {
        ais.push({ x: ai.x, y: ai.y, color: `#${ai.skin.primary.toString(16).padStart(6, '0')}` });
      }
    }

    // Sample up to 60 food dots for minimap
    const foods = [];
    const step = Math.max(1, Math.floor(this.foodManager.foods.length / 60));
    for (let i = 0; i < this.foodManager.foods.length; i += step) {
      foods.push({ x: this.foodManager.foods[i].x, y: this.foodManager.foods[i].y });
    }

    let modeTask = null;
    if (this.modeTaskManager) {
      const evalResult = this.modeTaskManager.evaluate({
        size: this.player.segmentCount,
        foodCollected: this.player.foodCollected,
        score: this.player.score,
        eliminations: this.player.eliminations,
        rank: playerRank,
        activePlayers: allSnakes.length,
      });
      modeTask = evalResult.hudTask;

      if (evalResult.newlyCompleted.length > 0) {
        for (const completed of evalResult.newlyCompleted) {
          usePlayerStore.getState().addCoins(completed.rewardCoins);
          this.player.bonusCoins = (this.player.bonusCoins || 0) + completed.rewardCoins;
          this._spawnTaskBanner(`TASK DONE: ${completed.title} (+${completed.rewardCoins} Coins)`);
        }
      }
    }

    useHudStore.getState().publishSnapshot({
      mode: this.mode,
      score: this.player.score,
      size: this.player.segmentCount,
      rank: playerRank,
      activePlayers: allSnakes.length,
      eliminations: this.player.eliminations,
      foodCollected: this.player.foodCollected,
      coinsEarned: Math.floor(this.player.score / 15) + (this.player.bonusCoins || 0),
      boostEnergy: Math.round(this.player.boostEnergy),
      modeTask,
      leaderboard,
      minimap: {
        worldWidth: ARENA_CONFIG.worldWidth,
        worldHeight: ARENA_CONFIG.worldHeight,
        player: {
          x: this.player.x,
          y: this.player.y,
          color: this.playerUiColor || '#4ade80',
        },
        ais,
        foods,
      },
    });
  }

  _spawnTaskBanner(message) {
    if (!this.player) return;
    const text = this.add
      .text(this.player.x, this.player.y - 45, message, {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#4ade80',
        stroke: '#052e16',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(24);

    this.tweens.add({
      targets: text,
      y: this.player.y - 95,
      alpha: 0,
      duration: 1400,
      ease: 'Cubic.easeOut',
      onComplete: () => text.destroy(),
    });
  }

  _cleanup() {
    delete window.__snakeTouchInput;
    if (this.mapManager) {
      this.mapManager.destroy();
      this.mapManager = null;
    }
    if (this.player) {
      this.player.destroy();
      this.player = null;
    }
    if (this.aiController) {
      this.aiController.destroy();
      this.aiController = null;
    }
    if (this.foodDropManager) {
      this.foodDropManager.reset();
      this.foodDropManager = null;
    }
    if (this.foodHistoryManager) {
      this.foodHistoryManager.clearAll();
      this.foodHistoryManager = null;
    }
    if (this.foodManager) {
      this.foodManager.destroy();
      this.foodManager = null;
    }
  }
}

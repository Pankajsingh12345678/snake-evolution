import * as Phaser from 'phaser';
import { ARENA_CONFIG, SNAKE_DEFAULTS } from '@/game/config/arenaConfig';
import { generateGameTextures } from '@/game/rendering/TextureGenerator';
import { MapManager } from '@/game/maps/MapManager';
import { getSkinById, toPhaserSkin } from '@/game/entities/snake/SnakeSkinRenderer';
import { getSocket } from '@/services/socket/SocketClient';
import { useMultiplayerStore } from '@/store/useMultiplayerStore';
import { useHudStore } from '@/store/useHudStore';
import { usePlayerStore } from '@/store/usePlayerStore';

export default class MultiplayerArenaScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MultiplayerArenaScene' });
    this.mapManager = null;
    this.socket = null;
    this.myPlayerId = null;
    this.roomCode = null;
    this.latestSnapshot = null;
    this.snakeVisuals = new Map();
    this.foodSprites = new Map();
    this.cameraTarget = null;
    this.keys = null;
    this.mouseActive = false;
    this.inputTimerMs = 0;
    this.hudTimerMs = 0;
    this.touchInput = { angle: null, boosting: false };
    this.hasEnded = false;
  }

  create() {
    this.hasEnded = false;
    const mpState = useMultiplayerStore.getState();
    this.myPlayerId = mpState.myPlayerId;
    this.roomCode = mpState.room?.code;
    this.latestSnapshot = mpState.initialState;

    generateGameTextures(this);

    const { worldWidth, worldHeight } = ARENA_CONFIG;
    this.cameras.main.setBounds(0, 0, worldWidth, worldHeight);

    this.mapManager = new MapManager(this, mpState.room?.mapId || 'crystal-storm');
    this.mapManager.build();

    this.cameraTarget = this.add.zone(worldWidth * 0.5, worldHeight * 0.5, 10, 10);
    this.cameras.main.startFollow(this.cameraTarget, true, 0.18, 0.18);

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
    });

    this.input.on('pointermove', () => {
      this.mouseActive = true;
    });

    window.__snakeTouchInput = (angle, boosting) => {
      this.touchInput.angle = angle;
      this.touchInput.boosting = boosting;
    };

    this.socket = getSocket();
    if (this.socket) {
      this._onGameState = (snapshot) => {
        this.latestSnapshot = snapshot;
      };
      this._onEliminated = (events) => {
        if (!Array.isArray(events)) return;
        for (const ev of events) {
          this._playBurst(ev.x, ev.y);
          if (ev.killerId === this.myPlayerId) {
            this._spawnBanner(ev.x, ev.y, `ELIMINATED ${ev.victimName}!`);
          }
        }
      };
      this._onMatchEnded = (result) => {
        if (this.hasEnded) return;
        this.hasEnded = true;
        useMultiplayerStore.getState().setMatchResult(result);
        const myEntry = result.rankings?.find((r) => r.playerId === this.myPlayerId);
        const coinsEarned = myEntry?.coinsEarned ?? 10;
        usePlayerStore.getState().recordMatchEnd({
          score: myEntry?.score ?? 0,
          eliminations: myEntry?.eliminations ?? 0,
          coinsEarned,
        });
        useHudStore.getState().setGameOver({
          isVictory: result.winnerId === this.myPlayerId,
          score: myEntry?.score ?? 0,
          eliminations: myEntry?.eliminations ?? 0,
          foodCollected: myEntry?.foodCollected ?? 0,
          coinsEarned,
        });
      };
      this._onReconnect = () => {
        const currentMp = useMultiplayerStore.getState();
        if (currentMp.room?.code && currentMp.sessionToken) {
          this.socket.emit('room:rejoin', {
            code: currentMp.room.code,
            sessionToken: currentMp.sessionToken,
          });
        }
      };

      this.socket.on('game:state', this._onGameState);
      this.socket.on('player:eliminated', this._onEliminated);
      this.socket.on('match:ended', this._onMatchEnded);
      this.socket.on('connect', this._onReconnect);
    }

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this._cleanup, this);
    this.events.once(Phaser.Scenes.Events.DESTROY, this._cleanup, this);
  }

  update(time, delta) {
    const dt = Math.min(delta / 1000, 0.05);

    if (this.mapManager) {
      this.mapManager.update(time, dt);
    }

    // 1. Send local player input at 20 Hz
    this.inputTimerMs += delta;
    if (this.inputTimerMs >= 50 && this.socket && !this.hasEnded) {
      this.inputTimerMs = 0;
      const mySnake = this.latestSnapshot?.snakes?.find((s) => s.id === this.myPlayerId);
      if (mySnake && mySnake.alive) {
        const input = this._readLocalInput(mySnake);
        this.socket.emit('player:input', input);
      }
    }

    // 2. Render & interpolate snakes + foods from server snapshot
    if (this.latestSnapshot) {
      this._syncFoods(this.latestSnapshot.foods || [], time);
      this._syncSnakes(this.latestSnapshot.snakes || []);
    }

    // 3. Publish HUD at 10 Hz
    this.hudTimerMs += delta;
    if (this.hudTimerMs >= 100 && this.latestSnapshot) {
      this.hudTimerMs = 0;
      this._publishHud(this.latestSnapshot);
    }
  }

  _readLocalInput(mySnake) {
    if (this.touchInput.angle !== null) {
      return { angle: this.touchInput.angle, boosting: Boolean(this.touchInput.boosting) };
    }

    let kx = 0;
    let ky = 0;
    if (this.keys.left.isDown || this.keys.arrowLeft.isDown) kx -= 1;
    if (this.keys.right.isDown || this.keys.arrowRight.isDown) kx += 1;
    if (this.keys.up.isDown || this.keys.arrowUp.isDown) ky -= 1;
    if (this.keys.down.isDown || this.keys.arrowDown.isDown) ky += 1;

    let angle = null;
    if (kx !== 0 || ky !== 0) {
      this.mouseActive = false;
      angle = Math.atan2(ky, kx);
    } else if (this.mouseActive) {
      const pointer = this.input.activePointer;
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const dx = worldPt.x - mySnake.x;
      const dy = worldPt.y - mySnake.y;
      if (dx * dx + dy * dy > 100) {
        angle = Math.atan2(dy, dx);
      }
    }

    const pointerBoost = this.input.activePointer.isDown && !this.touchInput.angle;
    const boosting = this.keys.space.isDown || pointerBoost;
    return { angle, boosting };
  }

  _syncFoods(serverFoods, time) {
    const activeIds = new Set();
    const t = time * 0.004;

    for (let i = 0; i < serverFoods.length; i += 1) {
      const f = serverFoods[i];
      activeIds.add(f.id);
      let entry = this.foodSprites.get(f.id);
      if (!entry) {
        const sprite = this.add
          .image(f.x, f.y, `food-${f.typeId}`)
          .setDepth(5)
          .setScale(0.95);
        entry = { sprite, phase: (f.id % 10) * 0.6 };
        this.foodSprites.set(f.id, entry);
      }
      entry.sprite.setScale(0.94 + Math.sin(t + entry.phase) * 0.06);
    }

    for (const [id, entry] of this.foodSprites.entries()) {
      if (!activeIds.has(id)) {
        entry.sprite.destroy();
        this.foodSprites.delete(id);
      }
    }
  }

  _syncSnakes(serverSnakes) {
    const aliveIds = new Set();
    let followTarget = null;

    for (let i = 0; i < serverSnakes.length; i += 1) {
      const s = serverSnakes[i];
      if (!s.alive) continue;
      aliveIds.add(s.id);

      let vis = this.snakeVisuals.get(s.id);
      if (!vis) {
        const skin = toPhaserSkin(getSkinById(s.skinId));
        const graphics = this.add.graphics().setDepth(s.id === this.myPlayerId ? 12 : 10);
        const label = this.add
          .text(s.x, s.y - 26, s.name, {
            fontFamily: 'system-ui, -apple-system, sans-serif',
            fontSize: '13px',
            fontStyle: 'bold',
            color: '#ffffff',
            stroke: '#0f172a',
            strokeThickness: 4,
          })
          .setOrigin(0.5, 1)
          .setDepth(15);

        vis = { graphics, label, skin, renderX: s.x, renderY: s.y };
        this.snakeVisuals.set(s.id, vis);
      }

      // Smooth interpolation toward server head
      vis.renderX = Phaser.Math.Linear(vis.renderX, s.x, 0.45);
      vis.renderY = Phaser.Math.Linear(vis.renderY, s.y, 0.45);

      if (s.id === this.myPlayerId) {
        followTarget = { x: vis.renderX, y: vis.renderY, segmentCount: s.segmentCount };
      } else if (!followTarget) {
        followTarget = { x: vis.renderX, y: vis.renderY, segmentCount: s.segmentCount };
      }

      this._drawSnake(vis, s);
    }

    for (const [id, vis] of this.snakeVisuals.entries()) {
      if (!aliveIds.has(id)) {
        vis.graphics.destroy();
        vis.label.destroy();
        this.snakeVisuals.delete(id);
      }
    }

    if (followTarget) {
      this.cameraTarget.setPosition(followTarget.x, followTarget.y);
      const extra = Math.max(0, followTarget.segmentCount - SNAKE_DEFAULTS.initialSegments);
      const desiredZoom = Math.max(0.68, 1 - extra * 0.0035);
      this.cameras.main.setZoom(Phaser.Math.Linear(this.cameras.main.zoom, desiredZoom, 0.08));
    }
  }

  _drawSnake(vis, s) {
    const g = vis.graphics;
    const skin = vis.skin;
    const segs = s.segments || [];
    const len = segs.length;
    const segR = SNAKE_DEFAULTS.segmentRadius;
    const headR = SNAKE_DEFAULTS.headRadius;

    g.clear();

    // Shadows
    g.fillStyle(0x090b1a, 0.28);
    for (let i = len - 1; i >= 0; i -= 1) {
      g.fillCircle(segs[i].x + 2, segs[i].y + 6, segR * 0.95);
    }
    g.fillCircle(vis.renderX + 2, vis.renderY + 6, headR * 0.98);

    // Body segments
    const palette = skin.bodyPalette;
    for (let i = len - 1; i >= 0; i -= 1) {
      const seg = segs[i];
      const tailStart = Math.floor(len * 0.8);
      let r = segR;
      if (i >= tailStart && len > tailStart) {
        const t = (i - tailStart) / Math.max(1, len - tailStart);
        r = Math.max(segR * 0.55, segR * (1 - t * 0.45));
      }
      const color = palette && palette.length ? palette[i % palette.length] : skin.primary;
      g.fillStyle(color, 1);
      g.fillCircle(seg.x, seg.y, r);
      g.lineStyle(1.5, 0x0f172a, 0.35);
      g.strokeCircle(seg.x, seg.y, r);
      g.fillStyle(skin.highlight, s.isBoosting ? 0.65 : 0.42);
      g.fillEllipse(seg.x - r * 0.18, seg.y - r * 0.35, r * 0.9, r * 0.45);
    }

    // Head
    g.fillStyle(skin.primary, 1);
    g.fillCircle(vis.renderX, vis.renderY, headR);
    g.lineStyle(2, 0x0f172a, 0.4);
    g.strokeCircle(vis.renderX, vis.renderY, headR);
    g.fillStyle(skin.highlight, 0.5);
    g.fillEllipse(vis.renderX - headR * 0.15, vis.renderY - headR * 0.38, headR, headR * 0.5);

    // Eyes
    const cos = Math.cos(s.angle);
    const sin = Math.sin(s.angle);
    const perpX = -sin;
    const perpY = cos;
    const eyeF = headR * 0.36;
    const eyeS = headR * 0.48;
    const lx = vis.renderX + cos * eyeF + perpX * eyeS;
    const ly = vis.renderY + sin * eyeF + perpY * eyeS;
    const rx = vis.renderX + cos * eyeF - perpX * eyeS;
    const ry = vis.renderY + sin * eyeF - perpY * eyeS;

    g.fillStyle(skin.eyeColor ?? 0xffffff, 1);
    g.fillCircle(lx, ly, 5.6);
    g.fillCircle(rx, ry, 5.6);
    g.fillStyle(skin.pupilColor ?? 0x0f172a, 1);
    g.fillCircle(lx + cos * 1.8, ly + sin * 1.8, 2.7);
    g.fillCircle(rx + cos * 1.8, ry + sin * 1.8, 2.7);

    vis.label.setPosition(vis.renderX, vis.renderY - headR - 8);
  }

  _publishHud(snapshot) {
    const snakes = snapshot.snakes || [];
    const mySnake = snakes.find((s) => s.id === this.myPlayerId);
    const aliveSnakes = snakes.filter((s) => s.alive);
    const leaderboard = (snapshot.leaderboard || []).map((e) => ({
      ...e,
      isPlayer: e.id === this.myPlayerId,
      color: getSkinById(e.skinId).primaryColor,
    }));
    const myRank = Math.max(1, leaderboard.findIndex((e) => e.isPlayer) + 1);

    const ais = aliveSnakes
      .filter((s) => s.id !== this.myPlayerId)
      .map((s) => ({
        x: s.x,
        y: s.y,
        color: getSkinById(s.skinId).primaryColor,
      }));

    const foods = [];
    const rawFoods = snapshot.foods || [];
    const step = Math.max(1, Math.floor(rawFoods.length / 60));
    for (let i = 0; i < rawFoods.length; i += step) {
      foods.push({ x: rawFoods[i].x, y: rawFoods[i].y });
    }

    useHudStore.getState().publishSnapshot({
      mode: 'multiplayer',
      score: mySnake?.score ?? 0,
      size: mySnake?.segmentCount ?? 12,
      rank: myRank,
      activePlayers: aliveSnakes.length,
      eliminations: mySnake?.eliminations ?? 0,
      foodCollected: mySnake?.foodCollected ?? 0,
      boostEnergy: mySnake?.boostEnergy ?? 100,
      leaderboard,
      minimap: {
        worldWidth: ARENA_CONFIG.worldWidth,
        worldHeight: ARENA_CONFIG.worldHeight,
        player: {
          x: mySnake?.x ?? 1600,
          y: mySnake?.y ?? 1600,
          color: mySnake ? getSkinById(mySnake.skinId).primaryColor : '#4ade80',
        },
        ais,
        foods,
      },
    });
  }

  _playBurst(x, y) {
    const ring = this.add.circle(x, y, 16, 0xfde047, 0.45).setDepth(18);
    ring.setStrokeStyle(4, 0xffffff, 0.9);
    this.tweens.add({
      targets: ring,
      scale: 3.4,
      alpha: 0,
      duration: 380,
      onComplete: () => ring.destroy(),
    });
  }

  _spawnBanner(x, y, message) {
    const text = this.add
      .text(x, y - 24, message, {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#fde047',
        stroke: '#0f172a',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(22);
    this.tweens.add({
      targets: text,
      y: y - 70,
      alpha: 0,
      duration: 1000,
      onComplete: () => text.destroy(),
    });
  }

  _cleanup() {
    delete window.__snakeTouchInput;
    if (this.socket) {
      this.socket.off('game:state', this._onGameState);
      this.socket.off('player:eliminated', this._onEliminated);
      this.socket.off('match:ended', this._onMatchEnded);
      this.socket.off('connect', this._onReconnect);
    }
    if (this.mapManager) {
      this.mapManager.destroy();
      this.mapManager = null;
    }
    for (const vis of this.snakeVisuals.values()) {
      vis.graphics.destroy();
      vis.label.destroy();
    }
    this.snakeVisuals.clear();
    for (const entry of this.foodSprites.values()) {
      entry.sprite.destroy();
    }
    this.foodSprites.clear();
  }
}

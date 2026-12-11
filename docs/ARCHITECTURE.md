# Snake Evolution — Architecture

## Overview
Snake Evolution is split into two independent JavaScript applications:

- **`frontend/`**: Next.js (App Router, React, JSX, Tailwind CSS, Zustand) for menus, modals, HUD, and progression UI, paired with **Phaser 3** (WebGL/Canvas) for 60 FPS arena rendering, snake movement, food, AI, and collision simulation.
- **`backend/`**: Node.js, Express.js, Socket.IO, PostgreSQL, and Redis for authentication, persistent cloud progression, and server-authoritative multiplayer rooms.

## Key Architectural Rules
- **Offline-first single-player**: Single-player Arena gameplay runs 100% locally in Phaser 3 + LocalStorage with zero backend dependency.
- **Separation of concerns**:
  - React handles UI overlays, menus, shop, customization, and HUD.
  - Phaser 3 handles the game loop, camera, entity rendering, spatial hashing, and physics/movement.
  - Zustand bridges infrequent UI state updates (score, rank, coins, modal state) without re-rendering React on every animation frame.
- **JavaScript only**: All source files use `.js` and `.jsx` (no TypeScript).

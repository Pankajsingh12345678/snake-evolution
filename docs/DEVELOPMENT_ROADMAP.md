# Snake Evolution — Development Roadmap

## Milestone 1: Foundation (Current)
- Frontend (Next.js App Router + Phaser 3 + Tailwind + Zustand) and Backend (Express + Socket.IO + Zod) initialized in JavaScript
- Home Screen matching visual reference (blue patterned background, top bar, left sidebar, snake preview, PLAY button, background button)
- Game Modes modal (Infinity, Battle Royale, Arena)
- Phaser 3 `BootScene` and `ArenaPreviewScene` with irregular rounded-tile floor

## Milestone 2: Arena & Player Snake
- Continuous world-space tiled arena, player red snake with glossy segments and eyes, smooth curved movement via position-history trail, camera follow with zoom, desktop & mobile controls

## Milestone 3: Gameplay Loop
- Original food sprites (burger, pizza, watermelon, donut, cookie, kiwi, cherries, cake, glowing/mystery food), collection, growth, boost energy system, spatial-hash collision detection, elimination & dropped food

## Milestone 4: AI Opponents
- 10–15 AI snakes with 5 personalities (Aggressive, Defensive, Food Hunter, Survivor, Trap Specialist), food targeting, obstacle/snake avoidance, combat, and dynamic ranking

## Milestone 5: Gameplay HUD
- Minimap, online/active player count, coins, objective progress bar, live leaderboard, pause & game-over screens

## Milestone 6: Backend & Persistence
- Express REST API, PostgreSQL schema/migrations, JWT auth, player profiles, cloud saves, coin transactions, match history, global leaderboard

## Milestone 7: Online Multiplayer
- Socket.IO matchmaking, game rooms, Redis transient room state, server-authoritative simulation & input validation, reconnection handling

## Milestone 8: Polish & Progression
- Snake skins & customization, shop, lucky wheel, daily gift, missions, Howler.js audio, performance optimization, responsive testing

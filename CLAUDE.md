# Space Invaders

Web-based clone of the 1978 Taito Space Invaders arcade game.

## Commands

- `npm run dev` - Start dev server on http://localhost:3000
- `npm run build` - Production build to dist/
- `npm run check` - Run all checks (typecheck + lint + format:check + test:run)
- `npm run typecheck` - TypeScript type checking
- `npm run lint` - ESLint
- `npm run test:run` - Vitest single pass
- `npm run test` - Vitest watch mode

Always run `npm run check` after making changes to verify nothing is broken.

## Tech Stack

- **Runtime**: React 19, TypeScript, Web Audio API
- **Bundler**: esbuild (dev server + production builds)
- **Testing**: Vitest + jsdom + @testing-library/react
- **Linting**: ESLint 9 (flat config), Prettier
- **Node**: Managed via mise (see mise.toml)

## Architecture

### Rendering: Canvas + React overlay

The game uses a dual-layer approach:
- **Canvas** (672x768, which is 224x256 native scaled 3x) handles all game rendering: sprites, shields, bullets, explosions. This is essential for pixel-level shield destruction and smooth animation.
- **React** manages UI overlays only (HUD, menus). These are absolutely positioned over the canvas via `App.css`.

### Game Loop: Fixed timestep

`GameEngine.ts` runs a `requestAnimationFrame` loop with a fixed 60 ticks/second accumulator pattern. Logic updates happen at a fixed rate regardless of display refresh rate. The accumulator is capped at 200ms to prevent spiral of death.

### Game State Machine

`GameState.ts` manages phase transitions: `menu → playing ⇌ paused → death → gameOver → menu`. Also tracks score, lives, wave number, and high score (persisted to localStorage).

### Entity Model

Simple classes in `src/game/entities/`, no ECS. Each entity owns its position, dimensions, and rendering logic:
- **Player** - Horizontal movement, death animation
- **Bullet** - Player projectiles (unlimited concurrent bullets, one spawned per space press)
- **Invader** - Individual invader with type (squid/crab/octopus), explosion state
- **InvaderFormation** - Manages 55 invaders as a group: movement, speed scaling, animation frames. Speed is controlled by `moveInterval` which decreases as invaders die.
- **Shield** - Pixel buffer (`Uint8Array`) for pixel-level destruction. 4 shields with arch cutouts.
- **EnemyShot** - 3 types (rolling/plunger/squiggly) with distinct animated sprites
- **UFO** - Periodic spawn, deterministic score cycle

### Systems (src/game/systems/)

- **InputHandler** - Keyboard state tracking with `isDown` (held) and `consumeJustPressed` (single fire)
- **CollisionSystem** - AABB overlap detection + pixel-level shield collisions. Methods take individual entities, called in loops from GameEngine.
- **ScoringSystem** - Delegates to GameState.addScore
- **WaveSystem** - Creates formations (with wave offset for starting position) and shields

### Sprites (src/game/sprites/)

- `spriteData.ts` - All sprites as 2D arrays of 0s and 1s. No image files.
- `colors.ts` - Color constants per entity type

### Audio (src/game/audio/)

`AudioManager.ts` synthesizes all sounds via Web Audio API oscillators. No audio files. Sounds: shoot, invaderKill, playerDeath, ufo/ufoHit, 4-note march bass line.

### React Layer

- `App.tsx` - Canvas element + HUD overlay
- `useGameEngine.ts` - Hook that creates/destroys the GameEngine on mount, receives UI state updates via callback

## Key Constants (src/game/constants.ts)

All game tuning values live here: speeds, dimensions, scoring, timing. This is the first place to look for gameplay adjustments.

## Testing

Tests live in `src/__tests__/game/`. 76 tests across 9 files covering all entities, collision system, game state, and wave system. Tests use Vitest with jsdom environment. No canvas rendering tests (those require manual play-testing).

## Conventions

- Game logic operates in native 224x256 coordinates. The Renderer handles 3x scaling.
- Entity rendering methods take a `Renderer` instance. GameEngine orchestrates the render order.
- Inactive entities have `active = false` and are skipped in updates/rendering/collisions.
- Bullets are spawned as new objects and removed from the array when inactive.
- Enemy shots use a fixed pool of 3 `EnemyShot` objects that are reused.

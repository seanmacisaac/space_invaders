// Native game resolution (original Space Invaders)
export const GAME_WIDTH = 224;
export const GAME_HEIGHT = 256;

// Display scale factor (native * scale = canvas size)
export const SCALE = 3;
export const CANVAS_WIDTH = GAME_WIDTH * SCALE;
export const CANVAS_HEIGHT = GAME_HEIGHT * SCALE;

// Player
export const PLAYER_WIDTH = 13;
export const PLAYER_HEIGHT = 8;
export const PLAYER_Y = 216;
export const PLAYER_SPEED = 1; // pixels per tick
export const PLAYER_MIN_X = 16;
export const PLAYER_MAX_X = GAME_WIDTH - 16 - PLAYER_WIDTH;

// Player bullet
export const BULLET_WIDTH = 1;
export const BULLET_HEIGHT = 4;
export const BULLET_SPEED = 4; // pixels per tick (upward)

// Invaders
export const INVADER_ROWS = 5;
export const INVADER_COLS = 11;
export const INVADER_TOTAL = INVADER_ROWS * INVADER_COLS;
export const INVADER_SPACING_X = 16;
export const INVADER_SPACING_Y = 16;
export const INVADER_START_X = 26;
export const INVADER_START_Y = 48;
export const INVADER_DROP = 8;
export const INVADER_STEP_X = 2; // pixels per step

// Invader widths/heights per type
export const INVADER_WIDTH = {
  squid: 8,
  crab: 11,
  octopus: 12,
};
export const INVADER_HEIGHT = 8;

// Invader scoring
export const INVADER_POINTS = {
  squid: 30,
  crab: 20,
  octopus: 10,
} as const;

// Invader animation
export const INVADER_FRAME_COUNT = 2;

// Formation boundaries
export const FORMATION_LEFT_EDGE = 10;
export const FORMATION_RIGHT_EDGE = GAME_WIDTH - 10;

// Shields
export const SHIELD_COUNT = 4;
export const SHIELD_WIDTH = 22;
export const SHIELD_HEIGHT = 16;
export const SHIELD_Y = 192;
export const SHIELD_SPACING = 45;
export const SHIELD_FIRST_X = 32;

// Enemy shots
export const ENEMY_SHOT_SPEED = 1.5; // pixels per tick (downward)
export const MAX_ENEMY_SHOTS = 3;
export const ENEMY_SHOT_WIDTH = 3;
export const ENEMY_SHOT_HEIGHT = 7;

// UFO
export const UFO_WIDTH = 16;
export const UFO_HEIGHT = 7;
export const UFO_Y = 36;
export const UFO_SPEED = 0.5;
export const UFO_SPAWN_MIN_TICKS = 25 * 60; // ~25 seconds
export const UFO_SPAWN_MAX_TICKS = 40 * 60; // ~40 seconds
export const UFO_SCORE_CYCLE = [
  100, 50, 50, 100, 150, 100, 100, 50, 300, 100, 100, 100, 50, 150, 100, 50,
] as const;

// Lives
export const STARTING_LIVES = 3;
export const EXTRA_LIFE_SCORE = 1500;
export const MAX_LIVES = 5;

// Game over
export const INVADER_BOTTOM_LINE = PLAYER_Y - 8;

// Death animation
export const DEATH_ANIM_TICKS = 60; // 1 second
export const EXPLOSION_TICKS = 12;

// Timing
export const TICKS_PER_SECOND = 60;
export const TICK_DURATION_MS = 1000 / TICKS_PER_SECOND;

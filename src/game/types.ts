export interface Position {
  x: number;
  y: number;
}

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type InvaderType = "squid" | "crab" | "octopus";

export type GamePhase = "menu" | "playing" | "paused" | "death" | "gameOver" | "waveComplete";

export type EnemyShotType = "rolling" | "plunger" | "squiggly";

export interface GameUIState {
  score: number;
  highScore: number;
  lives: number;
  wave: number;
  phase: GamePhase;
}

export type SpriteData = number[][];

export interface Entity {
  position: Position;
  width: number;
  height: number;
  active: boolean;
  update(tick: number): void;
  getBounds(): BoundingBox;
}

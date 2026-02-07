import { GamePhase, GameUIState } from "./types";
import { STARTING_LIVES, EXTRA_LIFE_SCORE, MAX_LIVES } from "./constants";

export class GameState {
  phase: GamePhase = "menu";
  score = 0;
  highScore = 0;
  lives = STARTING_LIVES;
  wave = 1;
  extraLifeAwarded = false;

  constructor() {
    this.loadHighScore();
  }

  startGame(): void {
    this.phase = "playing";
    this.score = 0;
    this.lives = STARTING_LIVES;
    this.wave = 1;
    this.extraLifeAwarded = false;
  }

  addScore(points: number): void {
    this.score += points;
    if (this.score > this.highScore) {
      this.highScore = this.score;
      this.saveHighScore();
    }
    if (!this.extraLifeAwarded && this.score >= EXTRA_LIFE_SCORE) {
      this.extraLifeAwarded = true;
      if (this.lives < MAX_LIVES) {
        this.lives++;
      }
    }
  }

  playerDied(): boolean {
    this.lives--;
    if (this.lives <= 0) {
      this.phase = "gameOver";
      return false; // no lives remaining
    }
    this.phase = "death";
    return true; // lives remaining
  }

  respawn(): void {
    this.phase = "playing";
  }

  completeWave(): void {
    this.phase = "waveComplete";
    this.wave++;
  }

  startNextWave(): void {
    this.phase = "playing";
  }

  pause(): void {
    if (this.phase === "playing") {
      this.phase = "paused";
    }
  }

  unpause(): void {
    if (this.phase === "paused") {
      this.phase = "playing";
    }
  }

  gameOver(): void {
    this.phase = "gameOver";
  }

  returnToMenu(): void {
    this.phase = "menu";
  }

  getUIState(): GameUIState {
    return {
      score: this.score,
      highScore: this.highScore,
      lives: this.lives,
      wave: this.wave,
      phase: this.phase,
    };
  }

  private loadHighScore(): void {
    try {
      const stored = localStorage.getItem("spaceInvadersHighScore");
      if (stored) {
        this.highScore = parseInt(stored, 10) || 0;
      }
    } catch {
      // localStorage unavailable
    }
  }

  private saveHighScore(): void {
    try {
      localStorage.setItem("spaceInvadersHighScore", String(this.highScore));
    } catch {
      // localStorage unavailable
    }
  }
}

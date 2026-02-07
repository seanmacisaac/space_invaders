import { GameState } from "../GameState";

export class ScoringSystem {
  private gameState: GameState;

  constructor(gameState: GameState) {
    this.gameState = gameState;
  }

  addInvaderKill(points: number): void {
    this.gameState.addScore(points);
  }

  addUFOKill(points: number): void {
    this.gameState.addScore(points);
  }
}

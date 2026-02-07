import { describe, it, expect, beforeEach } from "vitest";
import { GameState } from "../../game/GameState";
import { STARTING_LIVES, EXTRA_LIFE_SCORE, MAX_LIVES } from "../../game/constants";

describe("GameState", () => {
  let state: GameState;

  beforeEach(() => {
    state = new GameState();
  });

  it("starts on menu phase", () => {
    expect(state.phase).toBe("menu");
  });

  it("startGame sets phase to playing", () => {
    state.startGame();
    expect(state.phase).toBe("playing");
    expect(state.score).toBe(0);
    expect(state.lives).toBe(STARTING_LIVES);
    expect(state.wave).toBe(1);
  });

  it("addScore increments score", () => {
    state.startGame();
    state.addScore(100);
    expect(state.score).toBe(100);
  });

  it("awards extra life at 1500 points", () => {
    state.startGame();
    const initialLives = state.lives;
    state.addScore(EXTRA_LIFE_SCORE);
    expect(state.lives).toBe(initialLives + 1);
  });

  it("only awards extra life once", () => {
    state.startGame();
    state.addScore(EXTRA_LIFE_SCORE);
    const livesAfterFirst = state.lives;
    state.addScore(EXTRA_LIFE_SCORE);
    expect(state.lives).toBe(livesAfterFirst);
  });

  it("does not exceed max lives", () => {
    state.startGame();
    state.lives = MAX_LIVES;
    state.addScore(EXTRA_LIFE_SCORE);
    expect(state.lives).toBe(MAX_LIVES);
  });

  it("playerDied decrements lives", () => {
    state.startGame();
    expect(state.lives).toBe(3);
    const alive = state.playerDied();
    expect(alive).toBe(true);
    expect(state.lives).toBe(2);
    expect(state.phase).toBe("death");
  });

  it("game over when all lives lost", () => {
    state.startGame();
    state.playerDied();
    state.playerDied();
    const alive = state.playerDied();
    expect(alive).toBe(false);
    expect(state.phase).toBe("gameOver");
  });

  it("completeWave increments wave", () => {
    state.startGame();
    state.completeWave();
    expect(state.wave).toBe(2);
    expect(state.phase).toBe("waveComplete");
  });

  it("pause and unpause toggles", () => {
    state.startGame();
    state.pause();
    expect(state.phase).toBe("paused");
    state.unpause();
    expect(state.phase).toBe("playing");
  });

  it("pause only works from playing state", () => {
    state.pause(); // in menu
    expect(state.phase).toBe("menu");
  });

  it("getUIState returns current values", () => {
    state.startGame();
    state.addScore(500);
    const ui = state.getUIState();
    expect(ui.score).toBe(500);
    expect(ui.lives).toBe(STARTING_LIVES);
    expect(ui.wave).toBe(1);
    expect(ui.phase).toBe("playing");
  });
});

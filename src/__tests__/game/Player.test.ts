import { describe, it, expect } from "vitest";
import { Player } from "../../game/entities/Player";
import { PLAYER_MIN_X, PLAYER_MAX_X, PLAYER_WIDTH } from "../../game/constants";

describe("Player", () => {
  it("spawns at center", () => {
    const player = new Player();
    expect(player.position.x).toBe((224 - PLAYER_WIDTH) / 2);
    expect(player.active).toBe(true);
  });

  it("moves left within bounds", () => {
    const player = new Player();
    player.position.x = PLAYER_MIN_X + 5;
    player.moveLeft();
    expect(player.position.x).toBe(PLAYER_MIN_X + 4);
  });

  it("does not move left past min bound", () => {
    const player = new Player();
    player.position.x = PLAYER_MIN_X;
    player.moveLeft();
    expect(player.position.x).toBe(PLAYER_MIN_X);
  });

  it("moves right within bounds", () => {
    const player = new Player();
    player.position.x = PLAYER_MAX_X - 5;
    player.moveRight();
    expect(player.position.x).toBe(PLAYER_MAX_X - 4);
  });

  it("does not move right past max bound", () => {
    const player = new Player();
    player.position.x = PLAYER_MAX_X;
    player.moveRight();
    expect(player.position.x).toBe(PLAYER_MAX_X);
  });

  it("does not move when dying", () => {
    const player = new Player();
    const startX = player.position.x;
    player.die();
    player.moveLeft();
    expect(player.position.x).toBe(startX);
  });

  it("death animation completes after 60 ticks", () => {
    const player = new Player();
    player.die();
    expect(player.dying).toBe(true);

    for (let i = 0; i < 59; i++) {
      expect(player.updateDeath()).toBe(false);
    }
    expect(player.updateDeath()).toBe(true);
    expect(player.dying).toBe(false);
  });

  it("respawns at center", () => {
    const player = new Player();
    player.position.x = 100;
    player.die();
    player.respawn();
    expect(player.position.x).toBe((224 - PLAYER_WIDTH) / 2);
    expect(player.dying).toBe(false);
    expect(player.active).toBe(true);
  });

  it("returns correct bounding box", () => {
    const player = new Player();
    const bounds = player.getBounds();
    expect(bounds.x).toBe(player.position.x);
    expect(bounds.y).toBe(player.position.y);
    expect(bounds.width).toBe(PLAYER_WIDTH);
    expect(bounds.height).toBe(8);
  });
});

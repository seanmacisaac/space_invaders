import { describe, it, expect } from "vitest";
import { InvaderFormation } from "../../game/entities/InvaderFormation";
import { INVADER_ROWS, INVADER_COLS } from "../../game/constants";

describe("InvaderFormation", () => {
  it("creates 55 invaders (5x11)", () => {
    const formation = new InvaderFormation();
    expect(formation.invaders.length).toBe(INVADER_ROWS * INVADER_COLS);
    expect(formation.invaders.length).toBe(55);
  });

  it("assigns correct types to rows", () => {
    const formation = new InvaderFormation();
    // Row 0 = squid, rows 1-2 = crab, rows 3-4 = octopus
    const row0 = formation.invaders.filter((inv) => inv.row === 0);
    const row1 = formation.invaders.filter((inv) => inv.row === 1);
    const row3 = formation.invaders.filter((inv) => inv.row === 3);

    expect(row0.every((inv) => inv.type === "squid")).toBe(true);
    expect(row1.every((inv) => inv.type === "crab")).toBe(true);
    expect(row3.every((inv) => inv.type === "octopus")).toBe(true);
  });

  it("reports correct alive count", () => {
    const formation = new InvaderFormation();
    expect(formation.aliveCount).toBe(55);

    formation.invaders[0].active = false;
    expect(formation.aliveCount).toBe(54);
  });

  it("allDead returns true when no invaders remain", () => {
    const formation = new InvaderFormation();
    expect(formation.allDead).toBe(false);

    formation.invaders.forEach((inv) => (inv.active = false));
    expect(formation.allDead).toBe(true);
  });

  it("speed increases as fewer invaders remain", () => {
    const formation = new InvaderFormation();
    const slowInterval = formation.moveInterval;

    // Kill 40 invaders
    for (let i = 0; i < 40; i++) {
      formation.invaders[i].active = false;
    }
    const fastInterval = formation.moveInterval;

    expect(fastInterval).toBeLessThan(slowInterval);
  });

  it("getShooterCandidates returns bottom-most invader per column", () => {
    const formation = new InvaderFormation();
    const candidates = formation.getShooterCandidates();

    // Should be 11 (one per column)
    expect(candidates.length).toBe(INVADER_COLS);

    // Each should be from the bottom row (row 4)
    for (const inv of candidates) {
      expect(inv.row).toBe(4);
    }
  });

  it("getShooterCandidates adjusts when bottom row is killed", () => {
    const formation = new InvaderFormation();
    // Kill all row 4 invaders
    formation.invaders.filter((inv) => inv.row === 4).forEach((inv) => (inv.active = false));

    const candidates = formation.getShooterCandidates();
    for (const inv of candidates) {
      expect(inv.row).toBe(3);
    }
  });

  it("formation moves horizontally", () => {
    const formation = new InvaderFormation();
    const initialX = formation.invaders[0].position.x;

    // Run enough updates to trigger a move
    for (let i = 0; i <= formation.moveInterval; i++) {
      formation.update();
    }

    // Should have moved right (direction starts as 1)
    expect(formation.invaders[0].position.x).toBeGreaterThan(initialX);
  });

  it("applies wave offset to starting position", () => {
    const formation0 = new InvaderFormation(0);
    const formation2 = new InvaderFormation(2);

    expect(formation2.invaders[0].position.y).toBeGreaterThan(formation0.invaders[0].position.y);
  });
});

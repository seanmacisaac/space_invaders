import { describe, it, expect } from "vitest";
import { WaveSystem } from "../../game/systems/WaveSystem";
import { SHIELD_COUNT } from "../../game/constants";

describe("WaveSystem", () => {
  const waveSystem = new WaveSystem();

  it("creates formation with 55 invaders", () => {
    const formation = waveSystem.createFormation(1);
    expect(formation.invaders.length).toBe(55);
  });

  it("later waves have invaders starting lower", () => {
    const f1 = waveSystem.createFormation(1);
    const f3 = waveSystem.createFormation(3);

    expect(f3.invaders[0].position.y).toBeGreaterThan(f1.invaders[0].position.y);
  });

  it("wave offset cycles every 7 waves", () => {
    const f1 = waveSystem.createFormation(1);
    const f8 = waveSystem.createFormation(8);

    expect(f8.invaders[0].position.y).toBe(f1.invaders[0].position.y);
  });

  it("creates correct number of shields", () => {
    const shields = waveSystem.createShields();
    expect(shields.length).toBe(SHIELD_COUNT);
  });

  it("shields are positioned correctly", () => {
    const shields = waveSystem.createShields();
    // Should be evenly spaced
    for (let i = 1; i < shields.length; i++) {
      const gap = shields[i].position.x - shields[i - 1].position.x;
      expect(gap).toBe(45); // SHIELD_SPACING
    }
  });
});

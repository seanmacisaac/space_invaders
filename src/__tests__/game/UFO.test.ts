import { describe, it, expect } from "vitest";
import { UFO } from "../../game/entities/UFO";
import { UFO_SCORE_CYCLE } from "../../game/constants";

describe("UFO", () => {
  it("starts inactive", () => {
    const ufo = new UFO();
    expect(ufo.active).toBe(false);
  });

  it("hit returns score from deterministic cycle", () => {
    const ufo = new UFO();
    ufo.active = true;
    const score1 = ufo.hit();
    expect(score1).toBe(UFO_SCORE_CYCLE[0]);

    ufo.active = true;
    ufo.exploding = false;
    const score2 = ufo.hit();
    expect(score2).toBe(UFO_SCORE_CYCLE[1]);
  });

  it("hit triggers explosion", () => {
    const ufo = new UFO();
    ufo.active = true;
    ufo.hit();
    expect(ufo.exploding).toBe(true);
  });

  it("explosion resolves after timer", () => {
    const ufo = new UFO();
    ufo.active = true;
    ufo.hit();

    for (let i = 0; i < 12; i++) {
      ufo.update();
    }
    expect(ufo.active).toBe(false);
    expect(ufo.exploding).toBe(false);
  });

  it("reset clears state", () => {
    const ufo = new UFO();
    ufo.active = true;
    ufo.exploding = true;
    ufo.reset();
    expect(ufo.active).toBe(false);
    expect(ufo.exploding).toBe(false);
    expect(ufo.spawnTimer).toBe(0);
  });

  it("score cycle wraps around", () => {
    const ufo = new UFO();
    const scores: number[] = [];
    for (let i = 0; i < UFO_SCORE_CYCLE.length + 1; i++) {
      ufo.active = true;
      ufo.exploding = false;
      scores.push(ufo.hit());
    }
    expect(scores[UFO_SCORE_CYCLE.length]).toBe(UFO_SCORE_CYCLE[0]);
  });
});

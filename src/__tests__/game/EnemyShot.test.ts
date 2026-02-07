import { describe, it, expect } from "vitest";
import { EnemyShot } from "../../game/entities/EnemyShot";
import { ENEMY_SHOT_SPEED } from "../../game/constants";

describe("EnemyShot", () => {
  it("starts inactive", () => {
    const shot = new EnemyShot("rolling");
    expect(shot.active).toBe(false);
  });

  it("fires from given position", () => {
    const shot = new EnemyShot("rolling");
    shot.fire(100, 100);
    expect(shot.active).toBe(true);
    expect(shot.position.x).toBe(100);
    expect(shot.position.y).toBe(100);
  });

  it("moves downward on update", () => {
    const shot = new EnemyShot("plunger");
    shot.fire(100, 100);
    shot.update();
    expect(shot.position.y).toBeCloseTo(100 + ENEMY_SHOT_SPEED);
  });

  it("deactivates when off screen", () => {
    const shot = new EnemyShot("squiggly");
    shot.fire(100, 260);
    shot.update();
    expect(shot.active).toBe(false);
  });

  it("hit triggers explosion", () => {
    const shot = new EnemyShot("rolling");
    shot.fire(100, 100);
    shot.hit();
    expect(shot.exploding).toBe(true);
    expect(shot.active).toBe(true);
  });

  it("explosion deactivates shot after timer", () => {
    const shot = new EnemyShot("rolling");
    shot.fire(100, 100);
    shot.hit();

    for (let i = 0; i < 8; i++) {
      shot.update();
    }
    expect(shot.active).toBe(false);
    expect(shot.exploding).toBe(false);
  });

  it("animates through 4 frames", () => {
    const shot = new EnemyShot("rolling");
    shot.fire(100, 100);

    // 4 ticks per frame change
    for (let i = 0; i < 4; i++) {
      shot.update();
    }
    expect(shot.animFrame).toBe(1);

    for (let i = 0; i < 4; i++) {
      shot.update();
    }
    expect(shot.animFrame).toBe(2);
  });

  it("cannot fire when already active", () => {
    const shot = new EnemyShot("rolling");
    shot.fire(100, 100);
    shot.fire(200, 200);
    expect(shot.position.x).toBe(100);
  });
});

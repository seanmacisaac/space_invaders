import { describe, it, expect } from "vitest";
import { Bullet } from "../../game/entities/Bullet";
import { BULLET_SPEED } from "../../game/constants";

describe("Bullet", () => {
  it("starts inactive", () => {
    const bullet = new Bullet();
    expect(bullet.active).toBe(false);
  });

  it("fires from given position", () => {
    const bullet = new Bullet();
    bullet.fire(100, 200);
    expect(bullet.active).toBe(true);
    expect(bullet.position.x).toBe(100);
    expect(bullet.position.y).toBe(200);
  });

  it("can be re-fired to a new position", () => {
    const bullet = new Bullet();
    bullet.fire(100, 200);
    bullet.fire(50, 50);
    expect(bullet.position.x).toBe(50);
    expect(bullet.position.y).toBe(50);
  });

  it("moves upward on update", () => {
    const bullet = new Bullet();
    bullet.fire(100, 200);
    bullet.update();
    expect(bullet.position.y).toBe(200 - BULLET_SPEED);
  });

  it("deactivates when off screen", () => {
    const bullet = new Bullet();
    // Fire from y=1 so after update: y = 1 - 4 = -3, y + height = -3 + 4 = 1, still active
    // Set y directly to just above screen edge
    bullet.fire(100, 3);
    // After update: y = 3 - 4 = -1, y + height = -1 + 4 = 3, still > 0
    bullet.update();
    expect(bullet.active).toBe(true);
    // After another update: y = -1 - 4 = -5, y + height = -5 + 4 = -1 < 0
    bullet.update();
    expect(bullet.active).toBe(false);
  });

  it("can be deactivated", () => {
    const bullet = new Bullet();
    bullet.fire(100, 200);
    bullet.deactivate();
    expect(bullet.active).toBe(false);
  });

  it("does not update when inactive", () => {
    const bullet = new Bullet();
    bullet.position.y = 100;
    bullet.update();
    expect(bullet.position.y).toBe(100);
  });
});

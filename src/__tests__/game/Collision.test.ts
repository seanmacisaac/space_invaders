import { describe, it, expect } from "vitest";
import { aabbOverlap, CollisionSystem } from "../../game/systems/CollisionSystem";
import { Bullet } from "../../game/entities/Bullet";
import { InvaderFormation } from "../../game/entities/InvaderFormation";
import { Player } from "../../game/entities/Player";
import { EnemyShot } from "../../game/entities/EnemyShot";
import { UFO } from "../../game/entities/UFO";

describe("aabbOverlap", () => {
  it("detects overlapping boxes", () => {
    const a = { x: 0, y: 0, width: 10, height: 10 };
    const b = { x: 5, y: 5, width: 10, height: 10 };
    expect(aabbOverlap(a, b)).toBe(true);
  });

  it("returns false for non-overlapping boxes", () => {
    const a = { x: 0, y: 0, width: 10, height: 10 };
    const b = { x: 20, y: 20, width: 10, height: 10 };
    expect(aabbOverlap(a, b)).toBe(false);
  });

  it("returns false for adjacent boxes (edge touching)", () => {
    const a = { x: 0, y: 0, width: 10, height: 10 };
    const b = { x: 10, y: 0, width: 10, height: 10 };
    expect(aabbOverlap(a, b)).toBe(false);
  });
});

describe("CollisionSystem", () => {
  const collisions = new CollisionSystem();

  describe("bullet vs invaders", () => {
    it("detects hit on invader", () => {
      const bullet = new Bullet();
      const formation = new InvaderFormation();
      const target = formation.invaders[0];

      bullet.fire(target.position.x + 1, target.position.y + 1);
      bullet.active = true;

      const result = collisions.checkBulletVsInvaders(bullet, formation);
      expect(result.invaderKilled).toBeDefined();
      expect(result.invaderKilled!.points).toBe(target.points);
      expect(bullet.active).toBe(false);
      expect(target.exploding).toBe(true);
    });

    it("misses when bullet is not near invaders", () => {
      const bullet = new Bullet();
      const formation = new InvaderFormation();
      bullet.fire(0, 0);

      const result = collisions.checkBulletVsInvaders(bullet, formation);
      expect(result.invaderKilled).toBeUndefined();
    });

    it("ignores inactive bullet", () => {
      const bullet = new Bullet();
      const formation = new InvaderFormation();
      const result = collisions.checkBulletVsInvaders(bullet, formation);
      expect(result.invaderKilled).toBeUndefined();
    });
  });

  describe("bullet vs UFO", () => {
    it("detects hit on UFO", () => {
      const bullet = new Bullet();
      const ufo = new UFO();
      ufo.active = true;
      ufo.position.x = 100;

      bullet.fire(105, ufo.position.y + 2);

      const result = collisions.checkBulletVsUFO(bullet, ufo);
      expect(result.ufoHit).toBeDefined();
      expect(result.ufoHit!.points).toBeGreaterThan(0);
    });
  });

  describe("shots vs player", () => {
    it("detects enemy shot hitting player", () => {
      const player = new Player();
      const shot = new EnemyShot("rolling");
      shot.fire(player.position.x + 2, player.position.y + 2);

      const result = collisions.checkShotsVsPlayer([shot], player);
      expect(result.playerHit).toBe(true);
      expect(shot.exploding).toBe(true);
    });

    it("ignores dying player", () => {
      const player = new Player();
      player.die();
      const shot = new EnemyShot("rolling");
      shot.fire(player.position.x + 2, player.position.y + 2);

      const result = collisions.checkShotsVsPlayer([shot], player);
      expect(result.playerHit).toBeUndefined();
    });
  });

  describe("bullet vs shots", () => {
    it("detects collision between player bullet and enemy shot", () => {
      const bullet = new Bullet();
      bullet.fire(100, 100);
      const shot = new EnemyShot("plunger");
      shot.fire(100, 100);

      const result = collisions.checkBulletVsShots(bullet, [shot]);
      expect(result.bulletShotCollision).toBe(true);
      expect(bullet.active).toBe(false);
      expect(shot.exploding).toBe(true);
    });
  });
});

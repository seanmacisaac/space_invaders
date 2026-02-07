import { BoundingBox } from "../types";
import { Bullet } from "../entities/Bullet";
import { InvaderFormation } from "../entities/InvaderFormation";
import { Shield } from "../entities/Shield";
import { Player } from "../entities/Player";
import { EnemyShot } from "../entities/EnemyShot";
import { UFO } from "../entities/UFO";
import { SHIELD_WIDTH, SHIELD_HEIGHT } from "../constants";

export function aabbOverlap(a: BoundingBox, b: BoundingBox): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export interface CollisionEvents {
  invaderKilled?: { row: number; col: number; points: number };
  playerHit?: boolean;
  ufoHit?: { points: number };
  bulletHitShield?: boolean;
  shotHitShield?: boolean;
  bulletShotCollision?: boolean;
}

export class CollisionSystem {
  checkBulletVsInvaders(bullet: Bullet, formation: InvaderFormation): CollisionEvents {
    if (!bullet.active) return {};
    const bulletBounds = bullet.getBounds();

    for (const inv of formation.invaders) {
      if (!inv.active || inv.exploding) continue;
      if (aabbOverlap(bulletBounds, inv.getBounds())) {
        bullet.deactivate();
        inv.hit();
        return {
          invaderKilled: { row: inv.row, col: inv.col, points: inv.points },
        };
      }
    }
    return {};
  }

  checkBulletVsUFO(bullet: Bullet, ufo: UFO): CollisionEvents {
    if (!bullet.active || !ufo.active || ufo.exploding) return {};
    if (aabbOverlap(bullet.getBounds(), ufo.getBounds())) {
      bullet.deactivate();
      const points = ufo.hit();
      return { ufoHit: { points } };
    }
    return {};
  }

  checkBulletVsShields(bullet: Bullet, shields: Shield[]): CollisionEvents {
    if (!bullet.active) return {};
    const bb = bullet.getBounds();

    for (const shield of shields) {
      if (!shield.active) continue;
      const sb = shield.getBounds();
      if (!aabbOverlap(bb, sb)) continue;

      // Check pixel-level
      const localX = Math.floor(bb.x + bb.width / 2 - shield.position.x);
      const localY = Math.floor(bb.y + bb.height - 1 - shield.position.y);

      if (localX >= 0 && localX < SHIELD_WIDTH && localY >= 0 && localY < SHIELD_HEIGHT) {
        if (shield.getPixel(localX, localY)) {
          shield.destroyPixels(localX, localY, 2);
          bullet.deactivate();
          return { bulletHitShield: true };
        }
      }
    }
    return {};
  }

  checkShotsVsPlayer(shots: EnemyShot[], player: Player): CollisionEvents {
    if (player.dying || !player.active) return {};
    const pb = player.getBounds();

    for (const shot of shots) {
      if (!shot.active || shot.exploding) continue;
      if (aabbOverlap(shot.getBounds(), pb)) {
        shot.hit();
        return { playerHit: true };
      }
    }
    return {};
  }

  checkShotsVsShields(shots: EnemyShot[], shields: Shield[]): CollisionEvents {
    let anyHit = false;

    for (const shot of shots) {
      if (!shot.active || shot.exploding) continue;
      const sb = shot.getBounds();

      for (const shield of shields) {
        if (!shield.active) continue;
        const shb = shield.getBounds();
        if (!aabbOverlap(sb, shb)) continue;

        // Check pixel-level from top of shot
        const localX = Math.floor(sb.x + sb.width / 2 - shield.position.x);
        const localY = Math.floor(sb.y - shield.position.y);

        if (localX >= 0 && localX < SHIELD_WIDTH && localY >= 0 && localY < SHIELD_HEIGHT) {
          if (shield.getPixel(localX, localY)) {
            shield.destroyPixels(localX, localY, 2);
            shot.hit();
            anyHit = true;
            break;
          }
        }
      }
    }
    return anyHit ? { shotHitShield: true } : {};
  }

  checkBulletVsShots(bullet: Bullet, shots: EnemyShot[]): CollisionEvents {
    if (!bullet.active) return {};
    const bb = bullet.getBounds();

    for (const shot of shots) {
      if (!shot.active || shot.exploding) continue;
      if (aabbOverlap(bb, shot.getBounds())) {
        bullet.deactivate();
        shot.hit();
        return { bulletShotCollision: true };
      }
    }
    return {};
  }

  checkInvadersVsShields(formation: InvaderFormation, shields: Shield[]): void {
    for (const inv of formation.invaders) {
      if (!inv.active || inv.exploding) continue;
      const ib = inv.getBounds();

      for (const shield of shields) {
        if (!shield.active) continue;
        if (aabbOverlap(ib, shield.getBounds())) {
          // Destroy the part of the shield that overlaps
          const overlapY = Math.floor(ib.y + ib.height - shield.position.y);
          if (overlapY >= 0) {
            shield.destroyFromRow(Math.max(0, overlapY - 2));
          }
        }
      }
    }
  }
}

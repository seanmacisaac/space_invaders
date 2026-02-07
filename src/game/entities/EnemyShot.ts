import { Position, BoundingBox, EnemyShotType, SpriteData } from "../types";
import { ENEMY_SHOT_SPEED, ENEMY_SHOT_WIDTH, ENEMY_SHOT_HEIGHT, GAME_HEIGHT } from "../constants";
import { Renderer } from "../rendering/Renderer";
import {
  ROLLING_SHOT_FRAMES,
  PLUNGER_SHOT_FRAMES,
  SQUIGGLY_SHOT_FRAMES,
  SHOT_EXPLOSION_SPRITE,
} from "../sprites/spriteData";
import { COLORS } from "../sprites/colors";

const FRAME_MAP: Record<EnemyShotType, SpriteData[]> = {
  rolling: ROLLING_SHOT_FRAMES,
  plunger: PLUNGER_SHOT_FRAMES,
  squiggly: SQUIGGLY_SHOT_FRAMES,
};

const COLOR_MAP: Record<EnemyShotType, string> = {
  rolling: COLORS.enemyShotRolling,
  plunger: COLORS.enemyShotPlunger,
  squiggly: COLORS.enemyShotSquiggly,
};

export class EnemyShot {
  position: Position;
  type: EnemyShotType;
  width = ENEMY_SHOT_WIDTH;
  height = ENEMY_SHOT_HEIGHT;
  active = false;
  exploding = false;
  explosionTimer = 0;
  animFrame = 0;
  animTimer = 0;

  constructor(type: EnemyShotType) {
    this.type = type;
    this.position = { x: 0, y: 0 };
  }

  fire(x: number, y: number): void {
    if (this.active) return;
    this.position.x = x;
    this.position.y = y;
    this.active = true;
    this.exploding = false;
    this.animFrame = 0;
    this.animTimer = 0;
  }

  update(): void {
    if (!this.active) return;

    if (this.exploding) {
      this.explosionTimer--;
      if (this.explosionTimer <= 0) {
        this.active = false;
        this.exploding = false;
      }
      return;
    }

    this.position.y += ENEMY_SHOT_SPEED;

    // Animate
    this.animTimer++;
    if (this.animTimer >= 4) {
      this.animTimer = 0;
      this.animFrame = (this.animFrame + 1) % 4;
    }

    // Off screen
    if (this.position.y > GAME_HEIGHT) {
      this.active = false;
    }
  }

  hit(): void {
    this.exploding = true;
    this.explosionTimer = 8;
  }

  deactivate(): void {
    this.active = false;
    this.exploding = false;
  }

  getBounds(): BoundingBox {
    return {
      x: this.position.x,
      y: this.position.y,
      width: this.width,
      height: this.height,
    };
  }

  render(renderer: Renderer): void {
    if (!this.active) return;
    if (this.exploding) {
      renderer.drawSprite(
        SHOT_EXPLOSION_SPRITE,
        this.position.x - 1,
        this.position.y - 1,
        COLOR_MAP[this.type],
      );
    } else {
      const frames = FRAME_MAP[this.type];
      renderer.drawSprite(
        frames[this.animFrame],
        this.position.x,
        this.position.y,
        COLOR_MAP[this.type],
      );
    }
  }
}

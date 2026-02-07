import { Position, BoundingBox, InvaderType } from "../types";
import { INVADER_WIDTH, INVADER_HEIGHT, INVADER_POINTS } from "../constants";
import { Renderer } from "../rendering/Renderer";
import {
  SQUID_SPRITE_1,
  SQUID_SPRITE_2,
  CRAB_SPRITE_1,
  CRAB_SPRITE_2,
  OCTOPUS_SPRITE_1,
  OCTOPUS_SPRITE_2,
  INVADER_EXPLOSION_SPRITE,
} from "../sprites/spriteData";
import { COLORS } from "../sprites/colors";
import { SpriteData } from "../types";
import { EXPLOSION_TICKS } from "../constants";

const SPRITE_MAP: Record<InvaderType, [SpriteData, SpriteData]> = {
  squid: [SQUID_SPRITE_1, SQUID_SPRITE_2],
  crab: [CRAB_SPRITE_1, CRAB_SPRITE_2],
  octopus: [OCTOPUS_SPRITE_1, OCTOPUS_SPRITE_2],
};

export class Invader {
  position: Position;
  type: InvaderType;
  width: number;
  height = INVADER_HEIGHT;
  active = true;
  exploding = false;
  explosionTimer = 0;
  row: number;
  col: number;
  points: number;

  constructor(type: InvaderType, row: number, col: number) {
    this.type = type;
    this.row = row;
    this.col = col;
    this.width = INVADER_WIDTH[type];
    this.points = INVADER_POINTS[type];
    this.position = { x: 0, y: 0 };
  }

  hit(): void {
    this.exploding = true;
    this.explosionTimer = EXPLOSION_TICKS;
  }

  updateExplosion(): boolean {
    if (!this.exploding) return false;
    this.explosionTimer--;
    if (this.explosionTimer <= 0) {
      this.active = false;
      this.exploding = false;
      return true; // explosion finished
    }
    return false;
  }

  getBounds(): BoundingBox {
    return {
      x: this.position.x,
      y: this.position.y,
      width: this.width,
      height: this.height,
    };
  }

  render(renderer: Renderer, frame: number): void {
    if (!this.active) return;
    if (this.exploding) {
      renderer.drawSprite(
        INVADER_EXPLOSION_SPRITE,
        this.position.x - 2,
        this.position.y,
        COLORS[this.type],
      );
    } else {
      const sprites = SPRITE_MAP[this.type];
      renderer.drawSprite(sprites[frame % 2], this.position.x, this.position.y, COLORS[this.type]);
    }
  }
}

import { Position, BoundingBox } from "../types";
import {
  PLAYER_WIDTH,
  PLAYER_HEIGHT,
  PLAYER_Y,
  PLAYER_SPEED,
  PLAYER_MIN_X,
  PLAYER_MAX_X,
} from "../constants";
import { Renderer } from "../rendering/Renderer";
import { PLAYER_SPRITE, PLAYER_EXPLOSION_SPRITE } from "../sprites/spriteData";
import { COLORS } from "../sprites/colors";

export class Player {
  position: Position;
  width = PLAYER_WIDTH;
  height = PLAYER_HEIGHT;
  active = true;
  dying = false;
  deathTimer = 0;

  constructor() {
    this.position = {
      x: (224 - PLAYER_WIDTH) / 2,
      y: PLAYER_Y,
    };
  }

  moveLeft(): void {
    if (!this.active || this.dying) return;
    this.position.x = Math.max(PLAYER_MIN_X, this.position.x - PLAYER_SPEED);
  }

  moveRight(): void {
    if (!this.active || this.dying) return;
    this.position.x = Math.min(PLAYER_MAX_X, this.position.x + PLAYER_SPEED);
  }

  die(): void {
    this.dying = true;
    this.deathTimer = 0;
  }

  updateDeath(): boolean {
    if (!this.dying) return false;
    this.deathTimer++;
    if (this.deathTimer >= 60) {
      this.dying = false;
      this.deathTimer = 0;
      return true; // death animation complete
    }
    return false;
  }

  respawn(): void {
    this.position.x = (224 - PLAYER_WIDTH) / 2;
    this.position.y = PLAYER_Y;
    this.dying = false;
    this.deathTimer = 0;
    this.active = true;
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
    if (this.dying) {
      renderer.drawSprite(
        PLAYER_EXPLOSION_SPRITE,
        this.position.x - 1,
        this.position.y,
        COLORS.player,
      );
    } else if (this.active) {
      renderer.drawSprite(PLAYER_SPRITE, this.position.x, this.position.y, COLORS.player);
    }
  }
}

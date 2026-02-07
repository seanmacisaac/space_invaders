import { Position, BoundingBox } from "../types";
import { BULLET_WIDTH, BULLET_HEIGHT, BULLET_SPEED } from "../constants";
import { Renderer } from "../rendering/Renderer";
import { COLORS } from "../sprites/colors";

export class Bullet {
  position: Position;
  width = BULLET_WIDTH;
  height = BULLET_HEIGHT;
  active = false;

  constructor() {
    this.position = { x: 0, y: 0 };
  }

  fire(x: number, y: number): void {
    this.position.x = x;
    this.position.y = y;
    this.active = true;
  }

  update(): void {
    if (!this.active) return;
    this.position.y -= BULLET_SPEED;
    if (this.position.y + this.height < 0) {
      this.active = false;
    }
  }

  deactivate(): void {
    this.active = false;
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
    renderer.drawRect(
      this.position.x,
      this.position.y,
      this.width,
      this.height,
      COLORS.playerBullet,
    );
  }
}

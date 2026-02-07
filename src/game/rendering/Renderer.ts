import { SpriteData } from "../types";
import { GAME_WIDTH, GAME_HEIGHT, SCALE, CANVAS_WIDTH, CANVAS_HEIGHT } from "../constants";
import { COLORS } from "../sprites/colors";

export class Renderer {
  private ctx: CanvasRenderingContext2D;

  constructor(canvas: HTMLCanvasElement) {
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not get 2D context");
    this.ctx = ctx;
    this.ctx.imageSmoothingEnabled = false;
  }

  clear(): void {
    this.ctx.fillStyle = "#000000";
    this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  drawSprite(sprite: SpriteData, x: number, y: number, color: string): void {
    this.ctx.fillStyle = color;
    for (let row = 0; row < sprite.length; row++) {
      for (let col = 0; col < sprite[row].length; col++) {
        if (sprite[row][col]) {
          this.ctx.fillRect((x + col) * SCALE, (y + row) * SCALE, SCALE, SCALE);
        }
      }
    }
  }

  drawPixelBuffer(
    buffer: Uint8Array,
    width: number,
    height: number,
    x: number,
    y: number,
    color: string,
  ): void {
    this.ctx.fillStyle = color;
    for (let row = 0; row < height; row++) {
      for (let col = 0; col < width; col++) {
        if (buffer[row * width + col]) {
          this.ctx.fillRect((x + col) * SCALE, (y + row) * SCALE, SCALE, SCALE);
        }
      }
    }
  }

  drawRect(x: number, y: number, width: number, height: number, color: string): void {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x * SCALE, y * SCALE, width * SCALE, height * SCALE);
  }

  drawGround(): void {
    this.ctx.fillStyle = COLORS.ground;
    this.ctx.fillRect(0, 232 * SCALE, GAME_WIDTH * SCALE, 1 * SCALE);
  }

  drawText(text: string, x: number, y: number, color: string = COLORS.text): void {
    this.ctx.fillStyle = color;
    this.ctx.font = `${8 * SCALE}px monospace`;
    this.ctx.textBaseline = "top";
    this.ctx.fillText(text, x * SCALE, y * SCALE);
  }

  getContext(): CanvasRenderingContext2D {
    return this.ctx;
  }

  getGameWidth(): number {
    return GAME_WIDTH;
  }

  getGameHeight(): number {
    return GAME_HEIGHT;
  }
}

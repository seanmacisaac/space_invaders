import { Position, BoundingBox } from "../types";
import { SHIELD_WIDTH, SHIELD_HEIGHT } from "../constants";
import { Renderer } from "../rendering/Renderer";
import { SHIELD_SPRITE } from "../sprites/spriteData";
import { COLORS } from "../sprites/colors";

export class Shield {
  position: Position;
  width = SHIELD_WIDTH;
  height = SHIELD_HEIGHT;
  active = true;
  pixels: Uint8Array;

  constructor(x: number, y: number) {
    this.position = { x, y };
    // Create pixel buffer from sprite template
    this.pixels = new Uint8Array(SHIELD_WIDTH * SHIELD_HEIGHT);
    for (let row = 0; row < SHIELD_HEIGHT; row++) {
      for (let col = 0; col < SHIELD_WIDTH; col++) {
        this.pixels[row * SHIELD_WIDTH + col] = SHIELD_SPRITE[row]?.[col] ?? 0;
      }
    }
  }

  /** Destroy pixels in a radius around (localX, localY). Returns true if any pixels were destroyed. */
  destroyPixels(localX: number, localY: number, radius: number): boolean {
    let destroyed = false;
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const px = localX + dx;
        const py = localY + dy;
        if (px < 0 || px >= SHIELD_WIDTH || py < 0 || py >= SHIELD_HEIGHT) continue;
        if (dx * dx + dy * dy <= radius * radius) {
          const idx = py * SHIELD_WIDTH + px;
          if (this.pixels[idx]) {
            this.pixels[idx] = 0;
            destroyed = true;
          }
        }
      }
    }
    return destroyed;
  }

  /** Check if a pixel at local coordinates is set */
  getPixel(localX: number, localY: number): boolean {
    if (localX < 0 || localX >= SHIELD_WIDTH || localY < 0 || localY >= SHIELD_HEIGHT) {
      return false;
    }
    return this.pixels[localY * SHIELD_WIDTH + localX] === 1;
  }

  /** Destroy all pixels at and below a certain row (for invader contact) */
  destroyFromRow(localRow: number): void {
    for (let row = localRow; row < SHIELD_HEIGHT; row++) {
      for (let col = 0; col < SHIELD_WIDTH; col++) {
        this.pixels[row * SHIELD_WIDTH + col] = 0;
      }
    }
  }

  /** Check if shield has any pixels remaining */
  hasPixels(): boolean {
    for (let i = 0; i < this.pixels.length; i++) {
      if (this.pixels[i]) return true;
    }
    return false;
  }

  reset(): void {
    for (let row = 0; row < SHIELD_HEIGHT; row++) {
      for (let col = 0; col < SHIELD_WIDTH; col++) {
        this.pixels[row * SHIELD_WIDTH + col] = SHIELD_SPRITE[row]?.[col] ?? 0;
      }
    }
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
    if (!this.active) return;
    renderer.drawPixelBuffer(
      this.pixels,
      SHIELD_WIDTH,
      SHIELD_HEIGHT,
      this.position.x,
      this.position.y,
      COLORS.shield,
    );
  }
}

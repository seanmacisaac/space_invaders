import { Invader } from "./Invader";
import { InvaderType } from "../types";
import {
  INVADER_ROWS,
  INVADER_COLS,
  INVADER_SPACING_X,
  INVADER_SPACING_Y,
  INVADER_START_X,
  INVADER_START_Y,
  INVADER_DROP,
  INVADER_STEP_X,
  FORMATION_LEFT_EDGE,
  FORMATION_RIGHT_EDGE,
} from "../constants";
import { Renderer } from "../rendering/Renderer";

// Row types: top = squid, next 2 = crab, bottom 2 = octopus
const ROW_TYPES: InvaderType[] = ["squid", "crab", "crab", "octopus", "octopus"];

export class InvaderFormation {
  invaders: Invader[] = [];
  direction: 1 | -1 = 1; // 1 = right, -1 = left
  animFrame = 0;
  moveTimer = 0;
  private baseX: number;
  private baseY: number;

  constructor(waveOffset = 0) {
    this.baseX = INVADER_START_X;
    this.baseY = INVADER_START_Y + waveOffset * INVADER_SPACING_Y;
    this.createFormation();
  }

  private createFormation(): void {
    this.invaders = [];
    for (let row = 0; row < INVADER_ROWS; row++) {
      const type = ROW_TYPES[row];
      for (let col = 0; col < INVADER_COLS; col++) {
        const invader = new Invader(type, row, col);
        invader.position.x = this.baseX + col * INVADER_SPACING_X;
        invader.position.y = this.baseY + row * INVADER_SPACING_Y;
        this.invaders.push(invader);
      }
    }
  }

  get aliveCount(): number {
    return this.invaders.filter((inv) => inv.active && !inv.exploding).length;
  }

  get allDead(): boolean {
    return this.aliveCount === 0;
  }

  /** Ticks between formation moves - fewer invaders = faster */
  get moveInterval(): number {
    const alive = this.aliveCount;
    if (alive <= 1) return 2;
    if (alive <= 5) return 4;
    if (alive <= 10) return 6;
    if (alive <= 20) return 10;
    if (alive <= 30) return 14;
    if (alive <= 40) return 16;
    return 18;
  }

  update(): void {
    // Update explosions
    for (const inv of this.invaders) {
      inv.updateExplosion();
    }

    this.moveTimer++;
    if (this.moveTimer < this.moveInterval) return;
    this.moveTimer = 0;

    // Check if we need to drop and reverse
    const shouldReverse = this.checkEdge();

    if (shouldReverse) {
      // Drop down
      for (const inv of this.invaders) {
        if (inv.active) {
          inv.position.y += INVADER_DROP;
        }
      }
      this.direction = (this.direction * -1) as 1 | -1;
    } else {
      // Move horizontally
      for (const inv of this.invaders) {
        if (inv.active) {
          inv.position.x += INVADER_STEP_X * this.direction;
        }
      }
    }

    this.animFrame = (this.animFrame + 1) % 2;
  }

  private checkEdge(): boolean {
    for (const inv of this.invaders) {
      if (!inv.active || inv.exploding) continue;
      const rightEdge = inv.position.x + inv.width;
      const leftEdge = inv.position.x;
      if (this.direction === 1 && rightEdge + INVADER_STEP_X >= FORMATION_RIGHT_EDGE) {
        return true;
      }
      if (this.direction === -1 && leftEdge - INVADER_STEP_X <= FORMATION_LEFT_EDGE) {
        return true;
      }
    }
    return false;
  }

  getBottomY(): number {
    let maxY = 0;
    for (const inv of this.invaders) {
      if (inv.active && !inv.exploding) {
        maxY = Math.max(maxY, inv.position.y + inv.height);
      }
    }
    return maxY;
  }

  /** Get a random alive invader from the bottom row of each column (for shooting) */
  getShooterCandidates(): Invader[] {
    const bottomPerCol: Map<number, Invader> = new Map();
    for (const inv of this.invaders) {
      if (!inv.active || inv.exploding) continue;
      const existing = bottomPerCol.get(inv.col);
      if (!existing || inv.row > existing.row) {
        bottomPerCol.set(inv.col, inv);
      }
    }
    return Array.from(bottomPerCol.values());
  }

  render(renderer: Renderer): void {
    for (const inv of this.invaders) {
      inv.render(renderer, this.animFrame);
    }
  }
}

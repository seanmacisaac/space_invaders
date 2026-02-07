import { Position, BoundingBox } from "../types";
import {
  UFO_WIDTH,
  UFO_HEIGHT,
  UFO_Y,
  UFO_SPEED,
  UFO_SPAWN_MIN_TICKS,
  UFO_SPAWN_MAX_TICKS,
  UFO_SCORE_CYCLE,
  GAME_WIDTH,
} from "../constants";
import { Renderer } from "../rendering/Renderer";
import { UFO_SPRITE, INVADER_EXPLOSION_SPRITE } from "../sprites/spriteData";
import { COLORS } from "../sprites/colors";
import { EXPLOSION_TICKS } from "../constants";

export class UFO {
  position: Position;
  width = UFO_WIDTH;
  height = UFO_HEIGHT;
  active = false;
  exploding = false;
  explosionTimer = 0;
  direction: 1 | -1 = 1;
  spawnTimer = 0;
  private scoreCycleIndex = 0;
  private nextSpawnTime: number;

  constructor() {
    this.position = { x: 0, y: UFO_Y };
    this.nextSpawnTime = this.randomSpawnTime();
  }

  private randomSpawnTime(): number {
    return (
      UFO_SPAWN_MIN_TICKS + Math.floor(Math.random() * (UFO_SPAWN_MAX_TICKS - UFO_SPAWN_MIN_TICKS))
    );
  }

  update(): void {
    if (this.exploding) {
      this.explosionTimer--;
      if (this.explosionTimer <= 0) {
        this.active = false;
        this.exploding = false;
      }
      return;
    }

    if (!this.active) {
      this.spawnTimer++;
      if (this.spawnTimer >= this.nextSpawnTime) {
        this.spawn();
      }
      return;
    }

    this.position.x += UFO_SPEED * this.direction;

    if (this.direction === 1 && this.position.x > GAME_WIDTH + UFO_WIDTH) {
      this.active = false;
      this.resetSpawnTimer();
    } else if (this.direction === -1 && this.position.x + UFO_WIDTH < 0) {
      this.active = false;
      this.resetSpawnTimer();
    }
  }

  private spawn(): void {
    this.active = true;
    this.direction = Math.random() < 0.5 ? 1 : -1;
    this.position.x = this.direction === 1 ? -UFO_WIDTH : GAME_WIDTH;
    this.position.y = UFO_Y;
  }

  private resetSpawnTimer(): void {
    this.spawnTimer = 0;
    this.nextSpawnTime = this.randomSpawnTime();
  }

  hit(): number {
    this.exploding = true;
    this.explosionTimer = EXPLOSION_TICKS;
    const score = UFO_SCORE_CYCLE[this.scoreCycleIndex % UFO_SCORE_CYCLE.length];
    this.scoreCycleIndex++;
    this.resetSpawnTimer();
    return score;
  }

  reset(): void {
    this.active = false;
    this.exploding = false;
    this.spawnTimer = 0;
    this.nextSpawnTime = this.randomSpawnTime();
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
      renderer.drawSprite(INVADER_EXPLOSION_SPRITE, this.position.x, this.position.y, COLORS.ufo);
    } else {
      renderer.drawSprite(UFO_SPRITE, this.position.x, this.position.y, COLORS.ufo);
    }
  }
}

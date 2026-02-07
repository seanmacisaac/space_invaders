import { GameUIState } from "./types";
import { GameState } from "./GameState";
import { Renderer } from "./rendering/Renderer";
import { InputHandler } from "./systems/InputHandler";
import { CollisionSystem } from "./systems/CollisionSystem";
import { ScoringSystem } from "./systems/ScoringSystem";
import { WaveSystem } from "./systems/WaveSystem";
import { AudioManager } from "./audio/AudioManager";
import { Player } from "./entities/Player";
import { Bullet } from "./entities/Bullet";
import { InvaderFormation } from "./entities/InvaderFormation";
import { Shield } from "./entities/Shield";
import { EnemyShot } from "./entities/EnemyShot";
import { UFO } from "./entities/UFO";
import { TICK_DURATION_MS, INVADER_BOTTOM_LINE, DEATH_ANIM_TICKS, PLAYER_WIDTH } from "./constants";
import { COLORS } from "./sprites/colors";

export type UICallback = (state: GameUIState) => void;

export class GameEngine {
  private renderer: Renderer;
  private input: InputHandler;
  private collisions: CollisionSystem;
  private scoring: ScoringSystem;
  private waveSystem: WaveSystem;
  private audio: AudioManager;
  private state: GameState;

  private player: Player;
  private bullets: Bullet[] = [];
  private formation: InvaderFormation;
  private shields: Shield[];
  private enemyShots: EnemyShot[];
  private ufo: UFO;

  private animFrameId = 0;
  private lastTime = 0;
  private accumulator = 0;
  private tick = 0;
  private running = false;

  private marchNoteIndex = 0;
  private enemyShotTimer = 0;
  private waveCompleteTimer = 0;
  private deathTimer = 0;

  private onUIUpdate: UICallback | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new Renderer(canvas);
    this.input = new InputHandler();
    this.collisions = new CollisionSystem();
    this.state = new GameState();
    this.scoring = new ScoringSystem(this.state);
    this.waveSystem = new WaveSystem();
    this.audio = new AudioManager();

    this.player = new Player();
    this.formation = this.waveSystem.createFormation(1);
    this.shields = this.waveSystem.createShields();
    this.enemyShots = [
      new EnemyShot("rolling"),
      new EnemyShot("plunger"),
      new EnemyShot("squiggly"),
    ];
    this.ufo = new UFO();
  }

  setUICallback(cb: UICallback): void {
    this.onUIUpdate = cb;
  }

  start(): void {
    this.input.attach();
    this.running = true;
    this.lastTime = performance.now();
    this.accumulator = 0;
    this.loop(this.lastTime);
  }

  stop(): void {
    this.running = false;
    this.input.detach();
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
    }
  }

  private loop = (time: number): void => {
    if (!this.running) return;

    const dt = time - this.lastTime;
    this.lastTime = time;
    this.accumulator += dt;

    // Cap accumulator to prevent spiral of death
    if (this.accumulator > 200) {
      this.accumulator = 200;
    }

    while (this.accumulator >= TICK_DURATION_MS) {
      this.update();
      this.accumulator -= TICK_DURATION_MS;
    }

    this.render();
    this.animFrameId = requestAnimationFrame(this.loop);
  };

  private update(): void {
    this.tick++;

    switch (this.state.phase) {
      case "menu":
        this.updateMenu();
        break;
      case "playing":
        this.updatePlaying();
        break;
      case "paused":
        this.updatePaused();
        break;
      case "death":
        this.updateDeath();
        break;
      case "waveComplete":
        this.updateWaveComplete();
        break;
      case "gameOver":
        this.updateGameOver();
        break;
    }

    this.input.clearFrame();
    this.notifyUI();
  }

  private updateMenu(): void {
    if (this.input.consumeJustPressed("Enter") || this.input.consumeJustPressed(" ")) {
      this.startNewGame();
    }
  }

  private updatePlaying(): void {
    // Pause
    if (this.input.consumeJustPressed("Escape") || this.input.consumeJustPressed("p")) {
      this.state.pause();
      return;
    }

    // Player movement
    if (this.input.isDown("ArrowLeft")) {
      this.player.moveLeft();
    }
    if (this.input.isDown("ArrowRight")) {
      this.player.moveRight();
    }

    // Fire
    if (this.input.consumeJustPressed(" ")) {
      const bullet = new Bullet();
      bullet.fire(
        this.player.position.x + Math.floor(PLAYER_WIDTH / 2),
        this.player.position.y - 4,
      );
      this.bullets.push(bullet);
      this.audio.play("shoot");
    }

    // Update bullets and remove inactive ones
    for (const bullet of this.bullets) {
      bullet.update();
    }
    this.bullets = this.bullets.filter((b) => b.active);
    this.formation.update();
    this.ufo.update();

    // Play march sound on formation steps
    if (this.formation.moveTimer === 0 && this.tick > 1) {
      const marchSounds = ["march1", "march2", "march3", "march4"] as const;
      this.audio.play(marchSounds[this.marchNoteIndex % 4]);
      this.marchNoteIndex++;
    }

    // Enemy fire
    this.updateEnemyFire();
    for (const shot of this.enemyShots) {
      shot.update();
    }

    // Collisions
    this.checkCollisions();

    // Check if invaders reached bottom
    if (this.formation.getBottomY() >= INVADER_BOTTOM_LINE) {
      this.state.gameOver();
      return;
    }

    // Check wave complete
    if (this.formation.allDead) {
      this.waveCompleteTimer = 60; // 1 second pause
      this.state.completeWave();
    }
  }

  private updatePaused(): void {
    if (this.input.consumeJustPressed("Escape") || this.input.consumeJustPressed("p")) {
      this.state.unpause();
    }
  }

  private updateDeath(): void {
    this.deathTimer++;
    this.player.updateDeath();

    if (this.deathTimer >= DEATH_ANIM_TICKS) {
      this.deathTimer = 0;
      this.player.respawn();
      this.clearProjectiles();
      this.state.respawn();
    }
  }

  private updateWaveComplete(): void {
    this.waveCompleteTimer--;
    if (this.waveCompleteTimer <= 0) {
      this.startNextWave();
    }
  }

  private updateGameOver(): void {
    if (this.input.consumeJustPressed("Enter") || this.input.consumeJustPressed(" ")) {
      this.state.returnToMenu();
    }
  }

  private startNewGame(): void {
    this.state.startGame();
    this.player.respawn();
    this.bullets = [];
    this.formation = this.waveSystem.createFormation(1);
    this.shields = this.waveSystem.createShields();
    this.clearProjectiles();
    this.ufo.reset();
    this.marchNoteIndex = 0;
  }

  private startNextWave(): void {
    this.state.startNextWave();
    this.formation = this.waveSystem.createFormation(this.state.wave);
    this.shields = this.waveSystem.createShields();
    this.clearProjectiles();
    this.ufo.reset();
    this.marchNoteIndex = 0;
  }

  private clearProjectiles(): void {
    this.bullets = [];
    for (const shot of this.enemyShots) {
      shot.deactivate();
    }
  }

  private updateEnemyFire(): void {
    this.enemyShotTimer++;
    // Fire rate scales with how many invaders are left
    const fireInterval = Math.max(20, Math.floor(this.formation.aliveCount * 1.2));
    if (this.enemyShotTimer < fireInterval) return;
    this.enemyShotTimer = 0;

    const candidates = this.formation.getShooterCandidates();
    if (candidates.length === 0) return;

    // Find an inactive shot slot
    const availableShot = this.enemyShots.find((s) => !s.active);
    if (!availableShot) return;

    const shooter = candidates[Math.floor(Math.random() * candidates.length)];
    availableShot.fire(
      shooter.position.x + Math.floor(shooter.width / 2),
      shooter.position.y + shooter.height,
    );
  }

  private checkCollisions(): void {
    // Player bullets vs invaders, UFO, shields, enemy shots
    for (const bullet of this.bullets) {
      const invHit = this.collisions.checkBulletVsInvaders(bullet, this.formation);
      if (invHit.invaderKilled) {
        this.scoring.addInvaderKill(invHit.invaderKilled.points);
        this.audio.play("invaderKill");
      }

      const ufoHit = this.collisions.checkBulletVsUFO(bullet, this.ufo);
      if (ufoHit.ufoHit) {
        this.scoring.addUFOKill(ufoHit.ufoHit.points);
        this.audio.play("ufoHit");
      }

      this.collisions.checkBulletVsShields(bullet, this.shields);
      this.collisions.checkBulletVsShots(bullet, this.enemyShots);
    }

    // Enemy shots vs player
    const playerHit = this.collisions.checkShotsVsPlayer(this.enemyShots, this.player);
    if (playerHit.playerHit) {
      this.player.die();
      this.audio.play("playerDeath");
      const alive = this.state.playerDied();
      if (alive) {
        this.deathTimer = 0;
      }
    }

    // Enemy shots vs shields
    this.collisions.checkShotsVsShields(this.enemyShots, this.shields);

    // Invaders vs shields
    this.collisions.checkInvadersVsShields(this.formation, this.shields);
  }

  private render(): void {
    this.renderer.clear();

    switch (this.state.phase) {
      case "menu":
        this.renderMenu();
        break;
      case "playing":
      case "paused":
      case "death":
        this.renderGame();
        if (this.state.phase === "paused") {
          this.renderPauseOverlay();
        }
        break;
      case "waveComplete":
        this.renderGame();
        break;
      case "gameOver":
        this.renderGame();
        this.renderGameOver();
        break;
    }
  }

  private renderMenu(): void {
    this.renderer.drawText("SPACE INVADERS", 40, 60, COLORS.text);
    this.renderer.drawText("PRESS ENTER", 52, 120, COLORS.player);
    this.renderer.drawText("TO START", 64, 140, COLORS.player);

    this.renderer.drawText("< > MOVE", 56, 180, COLORS.text);
    this.renderer.drawText("SPACE FIRE", 48, 196, COLORS.text);
    this.renderer.drawText("P PAUSE", 60, 212, COLORS.text);

    if (this.state.highScore > 0) {
      this.renderer.drawText(`HI ${this.state.highScore}`, 72, 40, COLORS.ufo);
    }
  }

  private renderGame(): void {
    this.formation.render(this.renderer);
    this.player.render(this.renderer);
    for (const bullet of this.bullets) {
      bullet.render(this.renderer);
    }
    this.ufo.render(this.renderer);

    for (const shield of this.shields) {
      shield.render(this.renderer);
    }
    for (const shot of this.enemyShots) {
      shot.render(this.renderer);
    }

    this.renderer.drawGround();
  }

  private renderPauseOverlay(): void {
    this.renderer.drawText("PAUSED", 76, 120, COLORS.text);
  }

  private renderGameOver(): void {
    this.renderer.drawText("GAME OVER", 60, 120, COLORS.ufo);
    this.renderer.drawText("PRESS ENTER", 52, 150, COLORS.text);
  }

  private notifyUI(): void {
    if (this.onUIUpdate) {
      this.onUIUpdate(this.state.getUIState());
    }
  }
}

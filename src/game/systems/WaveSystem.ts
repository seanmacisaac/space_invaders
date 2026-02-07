import { InvaderFormation } from "../entities/InvaderFormation";
import { Shield } from "../entities/Shield";
import { GameState } from "../GameState";
import { SHIELD_FIRST_X, SHIELD_SPACING, SHIELD_Y, SHIELD_COUNT } from "../constants";

export class WaveSystem {
  createFormation(wave: number): InvaderFormation {
    // Invaders start 1 row lower each wave, cycling every 7 waves
    const offset = (wave - 1) % 7;
    return new InvaderFormation(offset);
  }

  createShields(): Shield[] {
    const shields: Shield[] = [];
    for (let i = 0; i < SHIELD_COUNT; i++) {
      shields.push(new Shield(SHIELD_FIRST_X + i * SHIELD_SPACING, SHIELD_Y));
    }
    return shields;
  }

  checkWaveComplete(formation: InvaderFormation, gameState: GameState): boolean {
    if (formation.allDead) {
      gameState.completeWave();
      return true;
    }
    return false;
  }
}
